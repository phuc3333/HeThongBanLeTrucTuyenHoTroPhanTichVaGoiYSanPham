from django.contrib.auth import authenticate
from django.contrib.auth.tokens import default_token_generator
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ObjectDoesNotExist, ValidationError as DjangoValidationError
from django.db import transaction
from django.utils.encoding import force_str
from django.utils.http import urlsafe_base64_decode
from rest_framework_simplejwt.tokens import RefreshToken

from . import repositories
from .utils import gui_email_xac_thuc, gui_email_dat_lai_mat_khau


class LoiNguoiDung(Exception):
    pass


class LoiKhongTimThayNguoiDung(LoiNguoiDung):
    pass


class LoiXacThucTaiKhoan(LoiNguoiDung):
    pass


class LoiSaiMatKhau(LoiNguoiDung):
    pass


class LoiTaiKhoanChuaXacThuc(LoiNguoiDung):
    pass


class LoiLienKetDatLaiMatKhau(Exception):
    pass


class LoiMatKhauKhongHopLe(Exception):
    pass

def dang_ky_tai_khoan(du_lieu):
    email = du_lieu["email"].strip()
    du_lieu_tao_tai_khoan = {**du_lieu, "email": email}

    with transaction.atomic():
        if repositories.email_da_ton_tai(email):
            raise LoiNguoiDung("Email này đã được sử dụng.")

        tai_khoan, khach_hang = repositories.tao_tai_khoan_khach_hang(
            du_lieu_tao_tai_khoan
        )

    gui_email_xac_thuc(tai_khoan)

    return {
        "tai_khoan": tai_khoan,
        "du_lieu": {
            "email": tai_khoan.email,
            "hoten": khach_hang.hoten,
            "sdt": khach_hang.sdt,
            "diachi": khach_hang.diachi,
        },
    }


def dang_nhap(email, mat_khau):
    tai_khoan = authenticate(email=email, password=mat_khau)
    if tai_khoan is None:
        tai_khoan = authenticate(username=email, password=mat_khau)
    if tai_khoan is None:
        raise LoiSaiMatKhau("Email hoặc mật khẩu không chính xác.")
    if not tai_khoan.xacthuc:
        raise LoiTaiKhoanChuaXacThuc(
            "Tài khoản chưa được kích hoạt qua email."
        )

    khach_hang = repositories.lay_khach_hang_theo_tai_khoan(tai_khoan.id)
    refresh_token = RefreshToken.for_user(tai_khoan)

    return {
        "refresh": str(refresh_token),
        "access": str(refresh_token.access_token),
        "user": {
            "id": tai_khoan.id,
            "email": tai_khoan.email,
            "ho_ten": khach_hang.hoten if khach_hang else "",
            "is_staff": tai_khoan.is_staff,
            "vaitro": tai_khoan.vaitro,
        },
    }

def xac_thuc_email(ma_hoa_id, ma_xac_thuc):
    try:
        tai_khoan_id = force_str(urlsafe_base64_decode(ma_hoa_id))
    except (TypeError, ValueError, OverflowError):
        tai_khoan_id = None

    tai_khoan = (
        repositories.lay_tai_khoan_theo_id(tai_khoan_id)
        if tai_khoan_id is not None
        else None
    )
    if tai_khoan is None or not default_token_generator.check_token(
        tai_khoan,
        ma_xac_thuc,
    ):
        raise LoiXacThucTaiKhoan(
            "Đường dẫn xác thực đã hết hạn hoặc không hợp lệ."
        )

    if tai_khoan.xacthuc:
        return "Tài khoản đã được xác thực trước đó."

    repositories.danh_dau_tai_khoan_da_xac_thuc(tai_khoan)
    return "Xác thực thành công! Bạn có thể đăng nhập."

def gui_yeu_cau_dat_lai_mat_khau(email):
    tai_khoan = repositories.lay_tai_khoan_theo_email(email)
    if tai_khoan is None:
        return
    gui_email_dat_lai_mat_khau(tai_khoan)

def xac_nhan_dat_lai_mat_khau(ma_hoa_id, ma_xac_thuc, mat_khau_moi):
    try:
        tai_khoan_id = force_str(urlsafe_base64_decode(ma_hoa_id))
    except (TypeError, ValueError, OverflowError):
        raise LoiLienKetDatLaiMatKhau()

    tai_khoan = repositories.lay_tai_khoan_theo_id(tai_khoan_id)
    if tai_khoan is None or not default_token_generator.check_token(tai_khoan, ma_xac_thuc):
        raise LoiLienKetDatLaiMatKhau()

    try:
        validate_password(mat_khau_moi, user=tai_khoan)
    except DjangoValidationError as error:
        raise LoiMatKhauKhongHopLe(error.messages)
    tai_khoan.set_password(mat_khau_moi)
    repositories.luu_tai_khoan(tai_khoan, ["password"])


def lay_thong_tin_khach_hang(tai_khoan_id):
    khach_hang = repositories.lay_khach_hang_theo_tai_khoan(tai_khoan_id)
    if khach_hang is None:
        raise LoiKhongTimThayNguoiDung(
            "Không tìm thấy thông tin khách hàng."
        )
    return {
        "hoTen": khach_hang.hoten,
        "sdt": khach_hang.sdt,
        "diaChi": khach_hang.diachi,
    }

@transaction.atomic
def cap_nhat_thong_tin_khach_hang(tai_khoan_id, du_lieu):
    khach_hang = repositories.lay_khach_hang_theo_tai_khoan(tai_khoan_id)
    if khach_hang is None:
        raise LoiKhongTimThayNguoiDung(
            "Không tìm thấy thông tin khách hàng"
        )
    repositories.luu_thong_tin_khach_hang(khach_hang, du_lieu)
    return {
        "hoTen": khach_hang.hoten,
        "sdt": khach_hang.sdt,
        "diaChi": khach_hang.diachi,
    }

def doi_mat_khau(tai_khoan, mat_khau_hien_tai, mat_khau_moi):
    if not tai_khoan.check_password(mat_khau_hien_tai):
        raise LoiSaiMatKhau("Mật khẩu hiện tại không chính xác")
    tai_khoan.set_password(mat_khau_moi)
    repositories.luu_tai_khoan(tai_khoan, ["password"])

def lay_danh_sach_khach_hang_quan_tri():
    danh_sach = repositories.lay_danh_sach_khach_hang()

    ket_qua = []
    for khach_hang in danh_sach:
        try:
            phan_nhom = khach_hang.ket_qua_phan_nhom
            ten_nhom = phan_nhom.idnhom.tennhom
            thong_ke = {
                "so_don": phan_nhom.sodon,
                "tong_so_luong": phan_nhom.tongsoluong,
                "tong_chi_tieu": float(phan_nhom.tongchitieu),
            }
        except ObjectDoesNotExist:
            ten_nhom = None
            thong_ke = None

        ket_qua.append({
            "id": khach_hang.id,
            "hoten": khach_hang.hoten,
            "email": khach_hang.idnguoidung.email,
            "sdt": khach_hang.sdt,
            "diachi": khach_hang.diachi,
            "tennhom": ten_nhom,
            "thong_ke_mua_hang": thong_ke,
        })

    return ket_qua
