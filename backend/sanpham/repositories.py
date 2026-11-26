from datetime import timedelta

from django.db import connection
from django.db.models import Count, Q
from django.utils import timezone

from .models import DanhMuc, HinhAnhSanPham, SanPham


def lay_danh_muc_cong_khai():
    return DanhMuc.objects.all().order_by("id")


def lay_danh_muc_quan_tri():
    return DanhMuc.objects.annotate(
        soluongsanpham=Count("sanpham")
    ).order_by("id")


def lay_danh_muc_theo_id(danh_muc_id):
    try:
        return DanhMuc.objects.get(pk=danh_muc_id)
    except DanhMuc.DoesNotExist:
        return None


def ten_danh_muc_da_ton_tai(ten_danh_muc, bo_qua_id=None):
    danh_mucs = DanhMuc.objects.filter(tendanhmuc__iexact=ten_danh_muc)
    if bo_qua_id is not None:
        danh_mucs = danh_mucs.exclude(pk=bo_qua_id)
    return danh_mucs.exists()


def tao_danh_muc(du_lieu):
    return DanhMuc.objects.create(**du_lieu)


def luu_danh_muc(danh_muc, du_lieu):
    for ten_truong, gia_tri in du_lieu.items():
        setattr(danh_muc, ten_truong, gia_tri)
    danh_muc.save(update_fields=list(du_lieu))
    return danh_muc


def bo_danh_muc_khoi_san_pham(danh_muc_id):
    return SanPham.objects.filter(iddanhmuc_id=danh_muc_id).update(
        iddanhmuc=None
    )


def xoa_danh_muc(danh_muc):
    danh_muc.delete()


def lay_san_pham_cong_khai(tu_khoa=None, danh_muc_id=None):
    san_phams = (
        SanPham.objects.filter(trangthai=1)
        .select_related("iddanhmuc")
        .prefetch_related("danh_sach_anh")
        .order_by("-id")
    )
    if danh_muc_id is not None:
        san_phams = san_phams.filter(iddanhmuc_id=danh_muc_id)

    for tu, tu_khong_dau in tu_khoa or []:
        dieu_kien = (
            Q(tensanpham__icontains=tu)
            | Q(tensanpham_kodau__icontains=tu_khong_dau)
            | Q(mota__icontains=tu)
        )
        san_phams = san_phams.filter(dieu_kien)
    return san_phams


def lay_san_pham_quan_tri():
    return (
        SanPham.objects.select_related("iddanhmuc")
        .prefetch_related("danh_sach_anh")
        .order_by("-id")
    )


def lay_san_pham_ban_chay(so_ngay=30, gioi_han=8):
    moc_thoi_gian = timezone.now() - timedelta(days=so_ngay)
    with connection.cursor() as cursor:
        cursor.execute(
            """
            SELECT ct.idsanpham, SUM(ct.soluong) AS tong_da_ban
            FROM chitietdonhang ct
            INNER JOIN donhang dh ON dh.id = ct.iddonhang
            INNER JOIN sanpham sp ON sp.id = ct.idsanpham
            WHERE dh.trangthai = %s
              AND dh.ngaydat >= %s
              AND sp.trangthai = 1
              AND ct.idsanpham IS NOT NULL
            GROUP BY ct.idsanpham
            ORDER BY tong_da_ban DESC, ct.idsanpham DESC
            LIMIT %s
            """,
            [6, moc_thoi_gian, gioi_han],
        )
        return cursor.fetchall()


def lay_thong_tin_san_pham_ban_chay(danh_sach_id):
    return {
        san_pham.id: san_pham
        for san_pham in SanPham.objects.filter(id__in=danh_sach_id, trangthai=1)
        .select_related("iddanhmuc")
        .prefetch_related("danh_sach_anh")
    }


def lay_san_pham_theo_id(san_pham_id):
    try:
        return SanPham.objects.select_related("iddanhmuc").prefetch_related(
            "danh_sach_anh"
        ).get(pk=san_pham_id)
    except SanPham.DoesNotExist:
        return None


def tao_san_pham(du_lieu):
    return SanPham.objects.create(**du_lieu)


def luu_san_pham(san_pham, du_lieu):
    for ten_truong, gia_tri in du_lieu.items():
        setattr(san_pham, ten_truong, gia_tri)
    san_pham.save(update_fields=list(du_lieu))
    return san_pham


def lay_ten_tep_san_pham(san_pham):
    ten_tep = []
    if san_pham.hinh and san_pham.hinh.name:
        ten_tep.append(san_pham.hinh.name)
    ten_tep.extend(
        HinhAnhSanPham.objects.filter(idsanpham_id=san_pham.id)
        .exclude(hinh="")
        .values_list("hinh", flat=True)
    )
    return ten_tep


def xoa_san_pham(san_pham):
    san_pham.delete()


def lay_anh_san_pham_quan_tri():
    return HinhAnhSanPham.objects.select_related("idsanpham").order_by("id")


def lay_anh_theo_id(anh_id):
    try:
        return HinhAnhSanPham.objects.select_related("idsanpham").get(pk=anh_id)
    except HinhAnhSanPham.DoesNotExist:
        return None


def tao_anh_san_pham(du_lieu):
    return HinhAnhSanPham.objects.create(**du_lieu)


def luu_anh_san_pham(anh, du_lieu):
    for ten_truong, gia_tri in du_lieu.items():
        setattr(anh, ten_truong, gia_tri)
    anh.save(update_fields=list(du_lieu))
    return anh


def xoa_anh_san_pham(anh):
    anh.delete()
