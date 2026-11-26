from django.db.models import F, Sum
from django.utils import timezone

from giohang import repositories as giohang_repositories
from nguoidung.models import KhachHang, User
from sanpham.models import SanPham

from .models import ChiTietDonHang, DonHang, ThanhToan


def lay_don_hang_de_khoa(don_hang_id):
    try:
        return DonHang.objects.select_for_update().get(pk=don_hang_id)
    except DonHang.DoesNotExist:
        return None


def lay_khach_hang_theo_nguoi_dung(nguoi_dung_id):
    try:
        return KhachHang.objects.get(idnguoidung_id=nguoi_dung_id)
    except KhachHang.DoesNotExist:
        return None


def lay_lich_su_don_hang(khach_hang_id):
    return (
        DonHang.objects.filter(idkhachhang_id=khach_hang_id)
        .select_related("thong_tin_giao_hang__idshipper")
        .prefetch_related("chitiet__idsanpham", "thanhtoan")
        .order_by("-ngaydat")
    )


def lay_don_hang_quan_tri():
    return (
        DonHang.objects.prefetch_related("chitiet__idsanpham", "thanhtoan")
        .select_related("idkhachhang")
        .select_related("thong_tin_giao_hang__idshipper")
        .prefetch_related("lich_su_giao_that_bai__idshipper")
        .order_by("-ngaydat")
    )


def lay_thong_ke(thoi_diem_bat_dau_thang):
    doanh_thu = DonHang.objects.filter(
        trangthai=DonHang.TrangThaiDonHang.DA_GIAO,
        thong_tin_giao_hang__thoigiangiaothanhcong__gte=thoi_diem_bat_dau_thang,
        thong_tin_giao_hang__thoigiangiaothanhcong__lt=timezone.now(),
    ).aggregate(tong=Sum("tongtien"))["tong"]

    return {
        "tongdonhang": DonHang.objects.count(),
        "donhangmoi": DonHang.objects.filter(
            trangthai=DonHang.TrangThaiDonHang.CHO_XAC_NHAN
        ).count(),
        "doanhthuthang": doanh_thu or 0,
        "hethang": SanPham.objects.filter(soluong__lte=0).count(),
        "khachhang": User.objects.filter(
            ngaytao__gte=thoi_diem_bat_dau_thang,
            vaitro=1,
        ).count(),
    }


def lay_don_hang_cua_khach_de_khoa(don_hang_id, nguoi_dung_id):
    try:
        return DonHang.objects.select_for_update().get(
            pk=don_hang_id,
            idkhachhang__idnguoidung_id=nguoi_dung_id,
        )
    except DonHang.DoesNotExist:
        return None


def luu_trang_thai_don_hang(don_hang, trangthai):
    don_hang.trangthai = trangthai
    don_hang.save(update_fields=["trangthai"])


def lay_gio_hang_de_khoa(khach_hang_id):
    return giohang_repositories.lay_gio_hang_de_khoa(khach_hang_id)


def lay_chi_tiet_gio_hang_de_khoa(gio_hang):
    return giohang_repositories.lay_chi_tiet_gio_hang_de_khoa(gio_hang)


def lay_va_khoa_san_pham(ma_san_pham):
    return list(
        SanPham.objects.select_for_update()
        .filter(id__in=ma_san_pham)
        .order_by("id")
    )


def tao_don_hang(khach_hang_id, hoten, sdt, diachi, tongtien, trangthai, ngaydat):
    return DonHang.objects.create(
        idkhachhang_id=khach_hang_id,
        hoten=hoten,
        sdt=sdt,
        diachigiaohang=diachi,
        tongtien=tongtien,
        trangthai=trangthai,
        ngaydat=ngaydat,
    )


def tao_chi_tiet_don_hang(don_hang, cac_chi_tiet):
    ChiTietDonHang.objects.bulk_create([
        ChiTietDonHang(
            iddonhang=don_hang,
            idsanpham=san_pham,
            tensanpham=san_pham.tensanpham,
            dongia=san_pham.gia,
            soluong=so_luong,
            thanhtien=san_pham.gia * so_luong,
        )
        for san_pham, so_luong in cac_chi_tiet
    ])


def tru_ton_kho(san_pham_id, so_luong):
    return SanPham.objects.filter(
        pk=san_pham_id,
        soluong__gte=so_luong,
    ).update(soluong=F("soluong") - so_luong)


def tao_thanh_toan(don_hang, phuongthuc, sotien, thoigiantao):
    return ThanhToan.objects.create(
        iddonhang=don_hang,
        phuongthuc=phuongthuc,
        sotien=sotien,
        trangthai=ThanhToan.TrangThaiThanhToan.CHO_THANH_TOAN,
        thoigiantao=thoigiantao,
    )


def xoa_chi_tiet_gio_hang(gio_hang):
    return giohang_repositories.xoa_chi_tiet_gio_hang(gio_hang)


def don_hang_da_thanh_toan(don_hang):
    return don_hang.thanhtoan.filter(
        trangthai=ThanhToan.TrangThaiThanhToan.DA_THANH_TOAN
    ).exists()


def lay_so_luong_can_hoan(don_hang_id):
    return list(
        ChiTietDonHang.objects.filter(iddonhang_id=don_hang_id)
        .exclude(idsanpham__isnull=True)
        .values("idsanpham_id")
        .annotate(tong_soluong=Sum("soluong"))
    )


def khoa_san_pham_theo_id(ma_san_pham):
    return list(
        SanPham.objects.select_for_update()
        .filter(id__in=ma_san_pham)
        .order_by("id")
        .values_list("id", flat=True)
    )


def cong_ton_kho(ma_san_pham, so_luong):
    return SanPham.objects.filter(pk=ma_san_pham).update(
        soluong=F("soluong") + so_luong
    )


def cap_nhat_thanh_toan_cho_that_bai(don_hang):
    return don_hang.thanhtoan.filter(
        trangthai=ThanhToan.TrangThaiThanhToan.CHO_THANH_TOAN
    ).update(trangthai=ThanhToan.TrangThaiThanhToan.THAT_BAI)


def lay_thanh_toan_vnpay_de_khoa(don_hang):
    return (
        ThanhToan.objects.select_for_update()
        .filter(iddonhang=don_hang, phuongthuc=ThanhToan.PhuongThuc.VNPAY)
        .order_by("-id")
        .first()
    )


def tao_thanh_toan_vnpay_moi(don_hang, ma_yeu_cau, so_tien, thoi_gian_tao):
    return ThanhToan.objects.create(
        iddonhang=don_hang,
        phuongthuc=ThanhToan.PhuongThuc.VNPAY,
        mayeucau=ma_yeu_cau,
        sotien=so_tien,
        trangthai=ThanhToan.TrangThaiThanhToan.CHO_THANH_TOAN,
        thoigiantao=thoi_gian_tao,
    )


def lay_thanh_toan_theo_ma_yeu_cau_de_khoa(don_hang, ma_yeu_cau):
    try:
        return ThanhToan.objects.select_for_update().get(
            iddonhang=don_hang,
            mayeucau=ma_yeu_cau,
            phuongthuc=ThanhToan.PhuongThuc.VNPAY,
        )
    except ThanhToan.DoesNotExist:
        return None


def luu_thanh_toan(thanh_toan, cac_truong):
    thanh_toan.save(update_fields=cac_truong)
