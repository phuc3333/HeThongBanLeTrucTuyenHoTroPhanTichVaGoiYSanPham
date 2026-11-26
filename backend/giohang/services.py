from decimal import Decimal

from django.db import transaction
from django.utils import timezone

from . import repositories


class LoiGioHang(Exception):
    pass


class LoiKhongTimThay(LoiGioHang):
    pass


def _lay_khach_hang(nguoi_dung_id):
    khach_hang = repositories.lay_khach_hang_theo_nguoi_dung(nguoi_dung_id)
    if khach_hang is None:
        raise LoiKhongTimThay("Không tìm thấy thông tin khách hàng.")
    return khach_hang


def _tinh_tong_tien(cac_chi_tiet):
    return sum(
        (item.idsanpham.gia * item.soluong for item in cac_chi_tiet),
        Decimal("0.00"),
    )


def lay_gio_hang(nguoi_dung_id):
    khach_hang = _lay_khach_hang(nguoi_dung_id)
    cac_gio_hang = list(repositories.lay_gio_hang_cua_khach(khach_hang.id))
    for gio_hang in cac_gio_hang:
        gio_hang.tong_tien = _tinh_tong_tien(
            gio_hang.chitietgiohang_set.all()
        )
    return cac_gio_hang


@transaction.atomic
def them_vao_gio(nguoi_dung_id, san_pham_id, so_luong):
    khach_hang = _lay_khach_hang(nguoi_dung_id)
    san_pham = repositories.lay_san_pham(san_pham_id)
    if san_pham is None:
        raise LoiKhongTimThay("Không tìm thấy sản phẩm.")
    if san_pham.trangthai != 1:
        raise LoiGioHang("Sản phẩm hiện không kinh doanh.")

    thoi_gian_hien_tai = timezone.now()
    gio_hang = repositories.tao_hoac_lay_gio_hang(
        khach_hang,
        thoi_gian_hien_tai,
    )
    repositories.them_hoac_tang_chi_tiet(
        gio_hang,
        san_pham.id,
        so_luong,
    )
    repositories.cap_nhat_thoi_gian_gio_hang(gio_hang, thoi_gian_hien_tai)


@transaction.atomic
def cap_nhat_so_luong(nguoi_dung_id, chi_tiet_id, so_luong):
    khach_hang = _lay_khach_hang(nguoi_dung_id)
    chi_tiet = repositories.lay_chi_tiet_trong_gio_cua_khach_de_khoa(
        chi_tiet_id,
        khach_hang.id,
    )
    if chi_tiet is None:
        raise LoiKhongTimThay("Không tìm thấy sản phẩm trong giỏ hàng.")

    repositories.luu_so_luong(chi_tiet, so_luong)
    repositories.cap_nhat_thoi_gian_gio_hang(
        chi_tiet.idgiohang,
        timezone.now(),
    )

    cac_chi_tiet = repositories.lay_chi_tiet_gio_hang(chi_tiet.idgiohang)
    tong_tien = _tinh_tong_tien(cac_chi_tiet)
    return {
        "id": chi_tiet.id,
        "idgiohang": chi_tiet.idgiohang_id,
        "soluong": so_luong,
        "thanh_tien": chi_tiet.idsanpham.gia * so_luong,
        "tong_tien": tong_tien,
    }


@transaction.atomic
def xoa_khoi_gio(nguoi_dung_id, chi_tiet_id):
    khach_hang = _lay_khach_hang(nguoi_dung_id)
    chi_tiet = repositories.lay_chi_tiet_trong_gio_cua_khach_de_khoa(
        chi_tiet_id,
        khach_hang.id,
    )
    if chi_tiet is None:
        raise LoiKhongTimThay("Không tìm thấy sản phẩm trong giỏ hàng.")

    gio_hang = chi_tiet.idgiohang
    repositories.xoa_chi_tiet(chi_tiet)
    repositories.cap_nhat_thoi_gian_gio_hang(gio_hang, timezone.now())
