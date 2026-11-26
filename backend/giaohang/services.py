from django.db import transaction
from django.utils import timezone

from donhang.models import DonHang

from . import repositories


class LoiGiaoHang(Exception):
    pass


class LoiKhongTimThay(LoiGiaoHang):
    pass


def lay_danh_sach_shipper():
    return repositories.lay_danh_sach_shipper()


def lay_danh_sach_don_cua_shipper(shipper_id):
    return repositories.lay_don_giao_cua_shipper(shipper_id)


def lay_lich_su_that_bai_cua_shipper(shipper_id):
    return repositories.lay_lich_su_that_bai_cua_shipper(shipper_id)


@transaction.atomic
def phan_cong_shipper(don_hang_id, shipper_id):
    don_hang = repositories.lay_don_hang_de_khoa(don_hang_id)
    if don_hang is None:
        raise LoiKhongTimThay("Không tìm thấy đơn hàng.")

    giao_hang_hien_tai = repositories.lay_giao_hang_theo_don_de_khoa(
        don_hang_id
    )
    la_giao_lai = (
        don_hang.trangthai == DonHang.TrangThaiDonHang.GIAO_THAT_BAI
    )
    if la_giao_lai:
        if giao_hang_hien_tai is None:
            raise LoiGiaoHang("Đơn giao thất bại chưa có thông tin phân công.")
    elif don_hang.trangthai == DonHang.TrangThaiDonHang.DA_XAC_NHAN:
        if giao_hang_hien_tai is not None:
            raise LoiGiaoHang("Đơn hàng đã được phân công shipper.")
    else:
        raise LoiGiaoHang(
            "Chỉ phân công đơn đã xác nhận hoặc giao lại đơn thất bại."
        )

    shipper = repositories.lay_shipper(shipper_id)
    if shipper is None:
        raise LoiKhongTimThay("Không tìm thấy tài khoản shipper hợp lệ.")

    if la_giao_lai:
        repositories.cap_nhat_phan_cong(
            giao_hang_hien_tai,
            shipper,
            timezone.now(),
        )
    else:
        repositories.tao_phan_cong(don_hang, shipper)
    repositories.luu_trang_thai_don_hang(
        don_hang,
        DonHang.TrangThaiDonHang.DANG_GIAO,
    )
    return don_hang


@transaction.atomic
def hoan_tat_giao_hang(don_hang_id, shipper_id, anh_xac_nhan, ghi_chu):
    don_hang = repositories.lay_don_hang_de_khoa(don_hang_id)
    if don_hang is None:
        raise LoiKhongTimThay("Không tìm thấy đơn hàng.")

    giao_hang = repositories.lay_don_giao_de_khoa(don_hang_id)
    if giao_hang is None:
        raise LoiKhongTimThay("Đơn hàng chưa được phân công giao.")

    if giao_hang.idshipper_id != shipper_id:
        raise LoiGiaoHang("Bạn không được phân công giao đơn hàng này.")

    if don_hang.trangthai != DonHang.TrangThaiDonHang.DANG_GIAO:
        raise LoiGiaoHang("Đơn hàng không ở trạng thái đang giao.")

    repositories.luu_thong_tin_giao_hang(
        giao_hang,
        anh_xac_nhan,
        ghi_chu,
        timezone.now(),
    )
    repositories.luu_trang_thai_don_hang(
        don_hang,
        DonHang.TrangThaiDonHang.DA_GIAO,
    )
    return don_hang

@transaction.atomic
def bao_cao_giao_that_bai(don_hang_id,shipper_id,lydo,ghichu,anhbangchung):
    don_hang = repositories.lay_don_hang_de_khoa(don_hang_id)
    if don_hang is None:
        raise LoiKhongTimThay("Không tìm thấy đơn hàng")
    giao_hang = repositories.lay_don_giao_de_khoa(don_hang_id)
    if giao_hang is None:
        raise LoiKhongTimThay("Đơn hàng chưa được phân công giao")
    if giao_hang.idshipper_id != shipper_id:
        raise LoiGiaoHang("Bạn không được phân công giao đơn hàng này")
    if don_hang.trangthai != DonHang.TrangThaiDonHang.DANG_GIAO:
        raise LoiGiaoHang("Đơn hàng không ở trạng thái đang giao.")
    repositories.tao_lich_su_giao_that_bai(
        don_hang=don_hang,
        shipper_id=shipper_id,
        lydo=lydo,
        ghichu=ghichu,
        anhbangchung=anhbangchung,
    )
    repositories.luu_trang_thai_don_hang(don_hang, DonHang.TrangThaiDonHang.GIAO_THAT_BAI)
    return don_hang
