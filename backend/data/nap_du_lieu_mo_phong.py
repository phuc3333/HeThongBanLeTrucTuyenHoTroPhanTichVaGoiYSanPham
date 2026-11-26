"""Import synthetic retail transactions from data/*.csv for a local demo.

Run from the backend directory with its virtualenv:
    py data/nap_du_lieu_mo_phong.py

The importer intentionally refuses to run unless the only existing transaction
is the verified sample order #1. It writes an internal manifest and never
decrements product inventory.
"""

import csv
import os
import random
import sys
from datetime import datetime, timedelta
from decimal import Decimal
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_DIR))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "websitebanle.settings")

import django  # noqa: E402

django.setup()  # noqa: E402

from django.db import transaction  # noqa: E402
from django.conf import settings  # noqa: E402
from django.utils import timezone  # noqa: E402
from donhang.models import ChiTietDonHang, DonHang, ThanhToan  # noqa: E402
from giaohang.models import GiaoHang  # noqa: E402
from nguoidung.models import KhachHang, User  # noqa: E402
from sanpham.models import SanPham  # noqa: E402


DATA_DIR = BACKEND_DIR / "data"
ORDERS_FILE = DATA_DIR / "don_hang_mo_phong.csv"
LINES_FILE = DATA_DIR / "chi_tiet_don_hang_mo_phong.csv"
MANIFEST_FILE = DATA_DIR / "danh_sach_id_don_mo_phong.csv"
RNG = random.Random(20261030)

FIRST_NAMES = [
    "Minh", "Lan", "Hương", "Tuấn", "Linh", "Hạnh", "Nam", "Trang",
    "Phương", "Dũng", "Thảo", "Quân", "Ngọc", "Long", "Mai", "Hiếu",
    "Vy", "An", "Tâm", "Khánh",
]
LAST_NAMES = [
    "Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Vũ", "Đặng", "Bùi",
    "Đỗ", "Hồ",
]
MIDDLE_NAMES = ["Thị", "Văn", "Minh", "Ngọc", "Thanh", "Hoàng", "Gia"]
STREETS = [
    "Nguyễn Trãi", "Lê Lợi", "Trần Hưng Đạo", "Phan Chu Trinh",
    "Cách Mạng Tháng Tám", "Hai Bà Trưng", "Điện Biên Phủ",
    "Nguyễn Văn Cừ", "Pasteur", "Lý Thường Kiệt",
]
DISTRICTS = [
    "Quận 1", "Quận 3", "Quận 5", "Quận 7", "Quận 10",
    "Bình Thạnh", "Tân Bình", "Gò Vấp", "Phú Nhuận", "Thủ Đức",
]


def read_csv(path):
    if not path.exists():
        raise FileNotFoundError(f"Không tìm thấy file: {path}")
    with path.open("r", encoding="utf-8-sig", newline="") as file:
        return list(csv.DictReader(file))


def parse_datetime(value):
    parsed = datetime.fromisoformat(value)
    if settings.USE_TZ and timezone.is_naive(parsed):
        parsed = timezone.make_aware(parsed, timezone.get_current_timezone())
    elif not settings.USE_TZ and timezone.is_aware(parsed):
        parsed = timezone.make_naive(parsed, timezone.get_current_timezone())
    return parsed


def person_details(customer_number):
    rng = random.Random(70000 + customer_number)
    surname = rng.choice(LAST_NAMES)
    middle = rng.choice(MIDDLE_NAMES)
    first = rng.choice(FIRST_NAMES)
    name = f"{surname} {middle} {first}"
    phone = f"09{customer_number % 100:02d}{customer_number:07d}"
    address = (
        f"{rng.randint(1, 250)} {rng.choice(STREETS)}, "
        f"{rng.choice(DISTRICTS)}, TP. Hồ Chí Minh"
    )
    return name, phone, address


def main():
    if MANIFEST_FILE.exists():
        raise RuntimeError(
            f"Đã có manifest {MANIFEST_FILE.name}; dừng để tránh nhập trùng."
        )

    order_rows = read_csv(ORDERS_FILE)
    line_rows = read_csv(LINES_FILE)
    if not order_rows or not line_rows:
        raise ValueError("CSV đơn hàng hoặc chi tiết đơn hàng đang trống.")

    required_orders = {"id_don", "id_khach", "ngay_dat", "tongtien"}
    required_lines = {
        "id_don", "id_khach", "idsanpham", "tensanpham",
        "dongia", "soluong", "thanhtien",
    }
    if not required_orders.issubset(order_rows[0]):
        raise ValueError(f"CSV đơn thiếu cột: {required_orders - set(order_rows[0])}")
    if not required_lines.issubset(line_rows[0]):
        raise ValueError(f"CSV chi tiết thiếu cột: {required_lines - set(line_rows[0])}")

    # The one sample transaction was created manually and verified in the UI.
    # Only import into the known-clean state to prevent duplicate/unsafe writes.
    current_counts = (
        DonHang.objects.count(),
        ChiTietDonHang.objects.count(),
        ThanhToan.objects.count(),
        GiaoHang.objects.count(),
    )
    if current_counts != (1, 1, 1, 1):
        raise RuntimeError(
            "CSDL không còn ở trạng thái đã kiểm tra (mỗi bảng đơn/giao dịch "
            f"phải có đúng 1 bản ghi thử). Số hiện tại: {current_counts}. Dừng import."
        )
    sample_order = DonHang.objects.get(pk=1)
    if sample_order.idkhachhang.idnguoidung.email != "khach1@gmail.com":
        raise RuntimeError("Đơn #1 không khớp khách thử đã xác minh; dừng import.")

    # Match notebook IDs to real auto-increment customer IDs through email.
    customers = {}
    for number in range(1, 201):
        email = f"khach{number}@gmail.com"
        try:
            customers[number] = KhachHang.objects.select_related("idnguoidung").get(
                idnguoidung__email=email,
                idnguoidung__vaitro=User.VaiTro.KHACH_HANG,
            )
        except KhachHang.DoesNotExist as exc:
            raise RuntimeError(f"Thiếu hồ sơ khách {email}; dừng import.") from exc

    shippers = list(
        User.objects.filter(vaitro=User.VaiTro.SHIPPER).order_by("id")
    )
    if len(shippers) < 5:
        raise RuntimeError(f"Cần 5 shipper, hiện tìm thấy {len(shippers)}.")
    shippers = shippers[:5]

    order_by_source_id = {int(row["id_don"]): row for row in order_rows}
    if 1 not in order_by_source_id:
        raise ValueError("CSV không có đơn mô phỏng id_don=1 đã thử trước đó.")
    lines_by_order = {}
    for row in line_rows:
        lines_by_order.setdefault(int(row["id_don"]), []).append(row)

    product_ids = {
        int(row["idsanpham"])
        for source_id, rows in lines_by_order.items()
        if source_id != 1
        for row in rows
    }
    products = SanPham.objects.in_bulk(product_ids)
    missing_products = product_ids - set(products)
    if missing_products:
        raise RuntimeError(f"Mã sản phẩm không còn trong CSDL: {sorted(missing_products)}")

    imported_manifest = [{"id_don_mo_phong": 1, "id_don_cSDL": sample_order.id}]
    imported_count = 0
    payment_counts = {"COD": 0, "VNPAY_SANDBOX": 0}

    with transaction.atomic():
        for source_id in sorted(order_by_source_id):
            if source_id == 1:
                continue
            order_row = order_by_source_id[source_id]
            customer_number = int(order_row["id_khach"])
            if customer_number not in customers:
                raise RuntimeError(f"Đơn nguồn {source_id} tham chiếu khách lạ.")
            source_lines = lines_by_order.get(source_id, [])
            if not source_lines:
                raise RuntimeError(f"Đơn nguồn {source_id} không có chi tiết.")

            customer = customers[customer_number]
            full_name, phone, address = person_details(customer_number)
            order_time = parse_datetime(order_row["ngay_dat"])
            total = Decimal(order_row["tongtien"]).quantize(Decimal("0.01"))
            order = DonHang.objects.create(
                idkhachhang=customer,
                hoten=full_name,
                sdt=phone,
                ngaydat=order_time,
                diachigiaohang=address,
                tongtien=total,
                trangthai=DonHang.TrangThaiDonHang.DA_GIAO,
            )

            details = []
            for row in source_lines:
                product_id = int(row["idsanpham"])
                if product_id not in products:
                    raise RuntimeError(f"Thiếu sản phẩm {product_id} trong đơn {source_id}.")
                details.append(ChiTietDonHang(
                    iddonhang=order,
                    idsanpham=products[product_id],
                    tensanpham=row["tensanpham"],
                    dongia=Decimal(row["dongia"]).quantize(Decimal("0.01")),
                    soluong=int(row["soluong"]),
                    thanhtien=Decimal(row["thanhtien"]).quantize(Decimal("0.01")),
                ))
            ChiTietDonHang.objects.bulk_create(details)

            is_cod = RNG.random() < 0.70
            method = ThanhToan.PhuongThuc.COD if is_cod else ThanhToan.PhuongThuc.VNPAY
            ThanhToan.objects.create(
                iddonhang=order,
                phuongthuc=method,
                sotien=total,
                trangthai=ThanhToan.TrangThaiThanhToan.DA_THANH_TOAN,
                thoigiantao=order_time,
                thoigianthanhtoan=order_time + timedelta(hours=2),
                magiaodich=(None if is_cod else f"DEMO-SBX-{source_id:06d}"),
            )

            assigned_at = order_time + timedelta(minutes=20)
            GiaoHang.objects.create(
                iddonhang=order,
                idshipper=shippers[(source_id - 1) % len(shippers)],
                thoigianphancong=assigned_at,
                thoigiangiaothanhcong=assigned_at + timedelta(hours=2),
                ghichu=None,
            )

            imported_manifest.append({
                "id_don_mo_phong": source_id,
                "id_don_cSDL": order.id,
            })
            imported_count += 1
            payment_counts["COD" if is_cod else "VNPAY_SANDBOX"] += 1

    # Internal cleanup/reference file; this label is not shown on the website.
    with MANIFEST_FILE.open("w", encoding="utf-8-sig", newline="") as file:
        writer = csv.DictWriter(
            file, fieldnames=["id_don_mo_phong", "id_don_cSDL"]
        )
        writer.writeheader()
        writer.writerows(imported_manifest)

    print(f"Đã nhập {imported_count} đơn; bỏ qua đơn thử nguồn #1.")
    print(f"Thanh toán COD: {payment_counts['COD']}")
    print(f"VNPay sandbox: {payment_counts['VNPAY_SANDBOX']}")
    print(f"Tổng đơn trong CSDL: {DonHang.objects.count()}")
    print(f"Danh sách ID nội bộ: {MANIFEST_FILE}")
    print("Tồn kho không bị trừ.")


if __name__ == "__main__":
    main()
