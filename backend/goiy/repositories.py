from django.db import connection, transaction
from collections import defaultdict

from donhang.models import ChiTietDonHang, DonHang
from sanpham.models import SanPham


def lay_gio_hang_don_da_giao():
    cac_dong_chi_tiet = ChiTietDonHang.objects.filter(
        iddonhang__trangthai=DonHang.TrangThaiDonHang.DA_GIAO,
        idsanpham__isnull=False,
    ).values_list("iddonhang_id", "idsanpham_id")

    san_pham_theo_don = defaultdict(set)
    for id_don_hang, id_san_pham in cac_dong_chi_tiet:
        san_pham_theo_don[id_don_hang].add(id_san_pham)

    return [sorted(danh_sach_id) for danh_sach_id in san_pham_theo_don.values()]


def thay_the_luat_goi_y(danh_sach_luat):
    with transaction.atomic(), connection.cursor() as cursor:
        cursor.execute("DELETE FROM goiy")
        cursor.executemany(
            """
            INSERT INTO goiy
                (idsanpham, idsanphamgoiy, support, confidence, lift)
            VALUES (%s, %s, %s, %s, %s)
            """,
            danh_sach_luat,
        )


def lay_luat_theo_san_pham(san_pham_id, gioi_han=8):
    with connection.cursor() as cursor:
        cursor.execute(
            """
            SELECT idsanphamgoiy, support, confidence, lift
            FROM goiy
            WHERE idsanpham = %s
            ORDER BY lift DESC, confidence DESC, support DESC
            LIMIT %s
            """,
            [san_pham_id, gioi_han],
        )
        return cursor.fetchall()


def lay_thong_tin_san_pham(danh_sach_id):
    return {
        san_pham.id: san_pham.tensanpham
        for san_pham in SanPham.objects.filter(id__in=danh_sach_id)
    }


def lay_san_pham_con_kinh_doanh(danh_sach_id):
    return {
        san_pham.id: san_pham
        for san_pham in SanPham.objects.filter(
            id__in=danh_sach_id,
            trangthai=1,
        )
        .select_related("iddanhmuc")
        .prefetch_related("danh_sach_anh")
    }
