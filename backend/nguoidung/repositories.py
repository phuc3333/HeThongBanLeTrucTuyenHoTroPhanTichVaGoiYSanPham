from .models import KhachHang, User


def email_da_ton_tai(email):
    return User.objects.filter(email__iexact=email).exists()


def tao_tai_khoan_khach_hang(du_lieu):
    tai_khoan = User.objects.create_user(
        email=du_lieu["email"],
        password=du_lieu["matkhau"],
        vaitro=1,
        xacthuc=False,
    )
    khach_hang = KhachHang.objects.create(
        idnguoidung=tai_khoan,
        hoten=du_lieu["hoten"],
        sdt=du_lieu.get("sdt") or None,
        diachi=du_lieu.get("diachi") or None,
    )
    return tai_khoan, khach_hang


def lay_tai_khoan_theo_id(tai_khoan_id):
    try:
        return User.objects.get(pk=tai_khoan_id)
    except User.DoesNotExist:
        return None

def lay_tai_khoan_theo_email(email):
    try:
        return User.objects.get(email__iexact=email.strip())
    except User.DoesNotExist:
        return None

def danh_dau_tai_khoan_da_xac_thuc(tai_khoan):
    tai_khoan.xacthuc = True
    tai_khoan.save(update_fields=["xacthuc"])


def lay_khach_hang_theo_tai_khoan(tai_khoan_id):
    try:
        return KhachHang.objects.get(idnguoidung_id=tai_khoan_id)
    except KhachHang.DoesNotExist:
        return None

def luu_thong_tin_khach_hang(khach_hang, du_lieu):
    khach_hang.hoten = du_lieu["hoTen"]
    khach_hang.sdt = du_lieu.get("sdt") or None
    khach_hang.diachi = du_lieu.get("diaChi") or None
    khach_hang.save(update_fields=["hoten","sdt","diachi"])

def luu_tai_khoan(tai_khoan, cac_truong):
    tai_khoan.save(update_fields = cac_truong)

def lay_danh_sach_khach_hang():
    return (
        KhachHang.objects.select_related(
            "idnguoidung",
            "ket_qua_phan_nhom__idnhom",
        ).order_by("-id")
    )
