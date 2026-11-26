from datetime import timedelta
from decimal import Decimal

from django.db import connection, transaction
from django.utils import timezone

from . import repositories
from .models import DonHang, ThanhToan
from .vnpay import create_vnpay_url


class LoiNghiepVu(Exception):
    pass


class LoiKhongTimThay(LoiNghiepVu):
    pass


@transaction.atomic
def dat_hang(khach_hang_id, ho_ten, so_dien_thoai, dia_chi, phuong_thuc):
    gio_hang = repositories.lay_gio_hang_de_khoa(khach_hang_id)
    if gio_hang is None:
        raise LoiNghiepVu("Không tìm thấy giỏ hàng.")

    cac_chi_tiet_gio = repositories.lay_chi_tiet_gio_hang_de_khoa(gio_hang)
    if not cac_chi_tiet_gio:
        raise LoiNghiepVu("Giỏ hàng đang trống.")

    ma_san_pham = sorted({chi_tiet.idsanpham_id for chi_tiet in cac_chi_tiet_gio})
    cac_san_pham = repositories.lay_va_khoa_san_pham(ma_san_pham)
    san_pham_theo_id = {san_pham.id: san_pham for san_pham in cac_san_pham}

    if len(san_pham_theo_id) != len(ma_san_pham):
        raise LoiNghiepVu("Một hoặc nhiều sản phẩm trong giỏ không còn tồn tại.")

    tong_tien = Decimal("0.00")
    for chi_tiet in cac_chi_tiet_gio:
        san_pham = san_pham_theo_id[chi_tiet.idsanpham_id]
        if san_pham.trangthai != 1:
            raise LoiNghiepVu(f"Sản phẩm {san_pham.tensanpham} đã ngừng kinh doanh.")
        if chi_tiet.soluong <= 0:
            raise LoiNghiepVu("Số lượng sản phẩm trong giỏ không hợp lệ.")
        if san_pham.soluong < chi_tiet.soluong:
            raise LoiNghiepVu(f"Sản phẩm {san_pham.tensanpham} không đủ tồn kho.")
        tong_tien += san_pham.gia * chi_tiet.soluong

    if phuong_thuc == ThanhToan.PhuongThuc.VNPAY:
        trang_thai_don = DonHang.TrangThaiDonHang.CHO_THANH_TOAN
    else:
        trang_thai_don = DonHang.TrangThaiDonHang.CHO_XAC_NHAN

    thoi_gian_dat = timezone.now()
    don_hang = repositories.tao_don_hang(
        khach_hang_id,
        ho_ten,
        so_dien_thoai,
        dia_chi,
        tong_tien,
        trang_thai_don,
        thoi_gian_dat,
    )

    repositories.tao_chi_tiet_don_hang(
        don_hang,
        [
            (san_pham_theo_id[item.idsanpham_id], item.soluong)
            for item in cac_chi_tiet_gio
        ],
    )

    for chi_tiet in cac_chi_tiet_gio:
        da_tru_kho = repositories.tru_ton_kho(
            chi_tiet.idsanpham_id,
            chi_tiet.soluong,
        )
        if da_tru_kho != 1:
            raise LoiNghiepVu("Không thể giữ số lượng tồn kho cho đơn hàng.")

    repositories.tao_thanh_toan(
        don_hang,
        phuong_thuc,
        tong_tien,
        thoi_gian_dat,
    )
    repositories.xoa_chi_tiet_gio_hang(gio_hang)
    return don_hang


def dat_hang_cho_nguoi_dung(
    nguoi_dung_id,
    ho_ten,
    so_dien_thoai,
    dia_chi,
    phuong_thuc,
):
    khach_hang = repositories.lay_khach_hang_theo_nguoi_dung(nguoi_dung_id)
    if khach_hang is None:
        raise LoiKhongTimThay("Không tìm thấy thông tin khách hàng.")

    return dat_hang(
        khach_hang.id,
        ho_ten,
        so_dien_thoai,
        dia_chi,
        phuong_thuc,
    )


def lay_lich_su_don_hang(nguoi_dung_id):
    khach_hang = repositories.lay_khach_hang_theo_nguoi_dung(nguoi_dung_id)
    if khach_hang is None:
        raise LoiKhongTimThay("Không tìm thấy thông tin khách hàng.")
    return repositories.lay_lich_su_don_hang(khach_hang.id)


def lay_don_hang_quan_tri():
    return repositories.lay_don_hang_quan_tri()


def cap_nhat_trang_thai_don_hang(don_hang_id, trang_thai_moi):
    if trang_thai_moi == DonHang.TrangThaiDonHang.DA_HUY:
        return huy_don_hang(don_hang_id)
    if trang_thai_moi == DonHang.TrangThaiDonHang.DA_XAC_NHAN:
        return xac_nhan_don_hang(don_hang_id)
    raise LoiNghiepVu("Không thể chuyển đơn sang trạng thái này.")


def lay_thong_ke_quan_tri():
    thoi_diem_bat_dau_thang = timezone.now().replace(
        day=1,
        hour=0,
        minute=0,
        second=0,
        microsecond=0,
    )
    return repositories.lay_thong_ke(thoi_diem_bat_dau_thang)


@transaction.atomic
def xac_nhan_don_hang(don_hang_id):
    don_hang = repositories.lay_don_hang_de_khoa(don_hang_id)
    if don_hang is None:
        raise LoiKhongTimThay("Không tìm thấy đơn hàng.")

    if don_hang.trangthai != DonHang.TrangThaiDonHang.CHO_XAC_NHAN:
        raise LoiNghiepVu("Đơn hàng không ở trạng thái chờ xác nhận.")

    repositories.luu_trang_thai_don_hang(
        don_hang,
        DonHang.TrangThaiDonHang.DA_XAC_NHAN,
    )
    return don_hang


def huy_don_hang(don_hang_id, nguoi_dung_id=None):
    if nguoi_dung_id is None:
        don_hang = repositories.lay_don_hang_de_khoa(don_hang_id)
    else:
        don_hang = repositories.lay_don_hang_cua_khach_de_khoa(
            don_hang_id, nguoi_dung_id
        )
    if don_hang is None:
        raise LoiKhongTimThay("Không tìm thấy đơn hàng.")

    trang_thai_duoc_huy = (
        DonHang.TrangThaiDonHang.CHO_XAC_NHAN,
    )
    if don_hang.trangthai not in trang_thai_duoc_huy:
        raise LoiNghiepVu("Trạng thái đơn hàng không cho phép hủy.")
    if repositories.don_hang_da_thanh_toan(don_hang):
        raise LoiNghiepVu("Đơn hàng đã thanh toán, không thể hủy.")
    # MySQL procedure owns the transaction that cancels the order, restores
    # stock, and marks pending payments failed. Do not wrap this call in
    # Django atomic(), because the procedure starts/commits its own transaction.
    with connection.cursor() as cursor:
        cursor.callproc("HuyDonHang", [don_hang.id])
        while cursor.nextset():
            if cursor.description:
                cursor.fetchall()
    return don_hang


def huy_don_giao_that_bai(don_hang_id):
    don_hang = repositories.lay_don_hang_quan_tri().filter(
        pk=don_hang_id
    ).first()
    if don_hang is None:
        raise LoiKhongTimThay("Không tìm thấy đơn hàng.")
    if don_hang.trangthai != DonHang.TrangThaiDonHang.GIAO_THAT_BAI:
        raise LoiNghiepVu("Đơn hàng không ở trạng thái giao thất bại.")

    # Procedure owns its transaction and restores reserved stock.
    with connection.cursor() as cursor:
        cursor.callproc("HuyDonGiaoThatBai", [don_hang.id])
        while cursor.nextset():
            if cursor.description:
                cursor.fetchall()

    don_hang.refresh_from_db()
    can_hoan_tien = repositories.don_hang_da_thanh_toan(don_hang)
    return don_hang, can_hoan_tien


@transaction.atomic
def tao_link_vnpay(request, order_id, nguoi_dung_id):
    don_hang = repositories.lay_don_hang_cua_khach_de_khoa(
        order_id,
        nguoi_dung_id,
    )
    if don_hang is None:
        raise LoiKhongTimThay("Không tìm thấy đơn hàng.")
    if don_hang.trangthai != DonHang.TrangThaiDonHang.CHO_THANH_TOAN:
        raise LoiNghiepVu("Đơn hàng không còn chờ thanh toán.")
    if don_hang.ngaydat <= timezone.now() - timedelta(hours=24):
        raise LoiNghiepVu("Đơn hàng đã hết hạn thanh toán.")

    thanh_toan = repositories.lay_thanh_toan_vnpay_de_khoa(don_hang)
    if thanh_toan is None:
        raise LoiNghiepVu("Không tìm thấy bản ghi thanh toán VNPay.")
    if thanh_toan.trangthai == ThanhToan.TrangThaiThanhToan.DA_THANH_TOAN:
        raise LoiNghiepVu("Đơn hàng đã được thanh toán.")
    if (
        thanh_toan.trangthai == ThanhToan.TrangThaiThanhToan.CHO_THANH_TOAN
        and thanh_toan.mayeucau
    ):
        # Let the customer explicitly request a fresh payment link at any time.
        # Mark the previous attempt failed so late callbacks cannot settle it.
        thanh_toan.trangthai = ThanhToan.TrangThaiThanhToan.THAT_BAI
        repositories.luu_thanh_toan(thanh_toan, ["trangthai"])

    payment_url, ma_yeu_cau = create_vnpay_url(
        request=request,
        order_id=don_hang.id,
        amount=don_hang.tongtien,
        order_desc=f"Thanh toan don hang {don_hang.id}",
    )

    if thanh_toan.trangthai == ThanhToan.TrangThaiThanhToan.THAT_BAI:
        repositories.tao_thanh_toan_vnpay_moi(
            don_hang,
            ma_yeu_cau,
            don_hang.tongtien,
            timezone.now(),
        )
    else:
        thanh_toan.mayeucau = ma_yeu_cau
        repositories.luu_thanh_toan(thanh_toan, ["mayeucau"])

    return payment_url


@transaction.atomic
def ghi_nhan_vnpay_thanh_cong(order_id, ma_yeu_cau, ma_giao_dich, so_tien_vnpay):
    if not ma_giao_dich:
        raise LoiNghiepVu("Thiếu mã giao dịch VNPay.")

    don_hang = repositories.lay_don_hang_de_khoa(order_id)
    if don_hang is None:
        raise LoiKhongTimThay("Không tìm thấy đơn hàng.")
    thanh_toan = repositories.lay_thanh_toan_theo_ma_yeu_cau_de_khoa(
        don_hang,
        ma_yeu_cau,
    )
    if thanh_toan is None:
        raise LoiKhongTimThay("Không tìm thấy giao dịch VNPay tương ứng.")

    try:
        so_tien_hop_le = int(so_tien_vnpay) == int(thanh_toan.sotien * 100)
    except (TypeError, ValueError):
        so_tien_hop_le = False
    if not so_tien_hop_le:
        raise LoiNghiepVu("Số tiền VNPay trả về không khớp với đơn hàng.")

    if (
        don_hang.trangthai == DonHang.TrangThaiDonHang.CHO_XAC_NHAN
        and thanh_toan.trangthai == ThanhToan.TrangThaiThanhToan.DA_THANH_TOAN
        and thanh_toan.magiaodich == ma_giao_dich
    ):
        return "Giao dịch đã được ghi nhận trước đó."

    if (
        don_hang.trangthai != DonHang.TrangThaiDonHang.CHO_THANH_TOAN
        or thanh_toan.trangthai != ThanhToan.TrangThaiThanhToan.CHO_THANH_TOAN
    ):
        raise LoiNghiepVu("Đơn hàng hoặc giao dịch không còn chờ thanh toán.")

    thanh_toan.trangthai = ThanhToan.TrangThaiThanhToan.DA_THANH_TOAN
    thanh_toan.magiaodich = ma_giao_dich
    thanh_toan.thoigianthanhtoan = timezone.now()
    repositories.luu_thanh_toan(
        thanh_toan,
        ["trangthai", "magiaodich", "thoigianthanhtoan"],
    )
    repositories.luu_trang_thai_don_hang(
        don_hang,
        DonHang.TrangThaiDonHang.CHO_XAC_NHAN,
    )
    return "Thanh toán VNPay thành công."


@transaction.atomic
def ghi_nhan_vnpay_that_bai(order_id, ma_yeu_cau):
    don_hang = repositories.lay_don_hang_de_khoa(order_id)
    if don_hang is None:
        raise LoiKhongTimThay("Không tìm thấy đơn hàng.")
    thanh_toan = repositories.lay_thanh_toan_theo_ma_yeu_cau_de_khoa(
        don_hang,
        ma_yeu_cau,
    )
    if thanh_toan is None:
        raise LoiKhongTimThay("Không tìm thấy giao dịch VNPay tương ứng.")

    con_han_thanh_toan = (
        don_hang.trangthai == DonHang.TrangThaiDonHang.CHO_THANH_TOAN
        and don_hang.ngaydat > timezone.now() - timedelta(hours=24)
    )
    if (
        con_han_thanh_toan
        and thanh_toan.trangthai == ThanhToan.TrangThaiThanhToan.CHO_THANH_TOAN
    ):
        thanh_toan.trangthai = ThanhToan.TrangThaiThanhToan.THAT_BAI
        repositories.luu_thanh_toan(thanh_toan, ["trangthai"])
    elif not (
        con_han_thanh_toan
        and thanh_toan.trangthai == ThanhToan.TrangThaiThanhToan.THAT_BAI
    ) and not (
        don_hang.trangthai == DonHang.TrangThaiDonHang.DA_HUY
        and thanh_toan.trangthai == ThanhToan.TrangThaiThanhToan.THAT_BAI
    ):
        raise LoiNghiepVu("Đơn hàng hoặc giao dịch không còn ở trạng thái chờ thanh toán.")

    return {
        "retry_allowed": con_han_thanh_toan,
        "message": (
            "Lần thanh toán chưa thành công; đơn vẫn còn hạn thanh toán."
            if con_han_thanh_toan
            else "Đơn hàng đã hết hạn hoặc đã bị hủy."
        ),
    }
