from django.db.models import F

from nguoidung.models import KhachHang
from sanpham.models import SanPham

from .models import ChiTietGioHang, GioHang


def lay_khach_hang_theo_nguoi_dung(nguoi_dung_id):
    try:
        return KhachHang.objects.get(idnguoidung_id=nguoi_dung_id)
    except KhachHang.DoesNotExist:
        return None


def lay_gio_hang_cua_khach(khach_hang_id):
    return (
        GioHang.objects.filter(idkhachhang_id=khach_hang_id)
        .prefetch_related("chitietgiohang_set__idsanpham")
        .order_by("id")
    )


def lay_gio_hang_de_khoa(khach_hang_id):
    return GioHang.objects.select_for_update().filter(
        idkhachhang_id=khach_hang_id
    ).first()


def tao_hoac_lay_gio_hang(khach_hang, thoi_gian_cap_nhat):
    gio_hang, _ = GioHang.objects.get_or_create(
        idkhachhang=khach_hang,
        defaults={"ngaycapnhat": thoi_gian_cap_nhat},
    )
    return gio_hang


def lay_san_pham(san_pham_id):
    try:
        return SanPham.objects.select_for_update().get(pk=san_pham_id)
    except SanPham.DoesNotExist:
        return None


def lay_chi_tiet_trong_gio_cua_khach_de_khoa(
    chi_tiet_id,
    khach_hang_id,
):
    try:
        return ChiTietGioHang.objects.select_for_update().select_related(
            "idgiohang",
            "idsanpham",
        ).get(
            pk=chi_tiet_id,
            idgiohang__idkhachhang_id=khach_hang_id,
        )
    except ChiTietGioHang.DoesNotExist:
        return None


def lay_chi_tiet_gio_hang_de_khoa(gio_hang):
    return list(
        ChiTietGioHang.objects.select_for_update()
        .filter(idgiohang=gio_hang)
        .order_by("idsanpham_id")
    )


def them_hoac_tang_chi_tiet(gio_hang, san_pham_id, so_luong):
    chi_tiet, moi_tao = ChiTietGioHang.objects.get_or_create(
        idgiohang=gio_hang,
        idsanpham_id=san_pham_id,
        defaults={"soluong": so_luong},
    )
    if not moi_tao:
        ChiTietGioHang.objects.filter(pk=chi_tiet.pk).update(
            soluong=F("soluong") + so_luong
        )


def lay_chi_tiet_gio_hang(gio_hang):
    return list(
        ChiTietGioHang.objects.filter(idgiohang=gio_hang)
        .select_related("idsanpham")
        .order_by("id")
    )


def luu_so_luong(chi_tiet, so_luong):
    chi_tiet.soluong = so_luong
    chi_tiet.save(update_fields=["soluong"])


def cap_nhat_thoi_gian_gio_hang(gio_hang, thoi_gian):
    gio_hang.ngaycapnhat = thoi_gian
    gio_hang.save(update_fields=["ngaycapnhat"])


def xoa_chi_tiet(chi_tiet):
    chi_tiet.delete()


def xoa_chi_tiet_gio_hang(gio_hang):
    return ChiTietGioHang.objects.filter(idgiohang=gio_hang).delete()
