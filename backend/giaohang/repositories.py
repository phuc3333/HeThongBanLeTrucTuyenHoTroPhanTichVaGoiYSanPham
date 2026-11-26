from django.db.models import Prefetch

from donhang.models import DonHang
from nguoidung.models import User

from .models import GiaoHang, LichSuGiaoThatBai


def lay_don_hang_de_khoa(don_hang_id):
    try:
        return DonHang.objects.select_for_update().get(pk=don_hang_id)
    except DonHang.DoesNotExist:
        return None


def lay_shipper(shipper_id):
    try:
        return User.objects.get(
            pk=shipper_id,
            vaitro=User.VaiTro.SHIPPER,
            xacthuc=True,
        )
    except User.DoesNotExist:
        return None


def lay_giao_hang_theo_don_de_khoa(don_hang_id):
    return (
        GiaoHang.objects.select_for_update()
        .filter(iddonhang_id=don_hang_id)
        .first()
    )


def tao_phan_cong(don_hang, shipper):
    return GiaoHang.objects.create(
        iddonhang=don_hang,
        idshipper=shipper,
    )


def cap_nhat_phan_cong(giao_hang, shipper, thoi_gian):
    giao_hang.idshipper = shipper
    giao_hang.thoigianphancong = thoi_gian
    giao_hang.save(update_fields=["idshipper", "thoigianphancong"])
    return giao_hang


def luu_trang_thai_don_hang(don_hang, trang_thai):
    don_hang.trangthai = trang_thai
    don_hang.save(update_fields=["trangthai"])


def lay_danh_sach_shipper():
    return User.objects.filter(
        vaitro=User.VaiTro.SHIPPER,
        xacthuc=True,
    ).order_by("id")


def lay_don_giao_cua_shipper(shipper_id):
    return (
        GiaoHang.objects.filter(
            idshipper_id=shipper_id,
            iddonhang__trangthai__in=[
                DonHang.TrangThaiDonHang.DANG_GIAO,
                DonHang.TrangThaiDonHang.DA_GIAO,
            ],
        )
        .select_related("iddonhang", "idshipper")
        .prefetch_related(
            "iddonhang__chitiet__idsanpham",
            "iddonhang__thanhtoan",
        )
        .order_by("-thoigianphancong")
    )


def lay_lich_su_that_bai_cua_shipper(shipper_id):
    return (
        LichSuGiaoThatBai.objects.filter(idshipper_id=shipper_id)
        .select_related("iddonhang", "idshipper")
        .prefetch_related(
            "iddonhang__chitiet__idsanpham",
            "iddonhang__thanhtoan",
        )
        .order_by("-thoigian")
    )


def lay_don_giao_de_khoa(don_hang_id):
    return (
        GiaoHang.objects.select_for_update()
        .filter(iddonhang_id=don_hang_id)
        .first()
    )


def luu_thong_tin_giao_hang(giao_hang, anh_xac_nhan, ghi_chu, thoi_gian):
    if anh_xac_nhan is not None:
        giao_hang.anhxacnhan = anh_xac_nhan

    giao_hang.ghichu = ghi_chu
    giao_hang.thoigiangiaothanhcong = thoi_gian
    giao_hang.save(
        update_fields=[
            "anhxacnhan",
            "ghichu",
            "thoigiangiaothanhcong",
        ]
    )

def tao_lich_su_giao_that_bai(don_hang,shipper_id,lydo,ghichu,anhbangchung,):
    return LichSuGiaoThatBai.objects.create(
        iddonhang=don_hang,
        idshipper_id=shipper_id,
        lydo=lydo,
        ghichu=ghichu,
        anhbangchung=anhbangchung,
    )
