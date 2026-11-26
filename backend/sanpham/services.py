from django.core.files.storage import default_storage
from django.db import transaction
from unidecode import unidecode

from . import repositories


class LoiNghiepVuSanPham(Exception):
    pass


class LoiKhongTimThaySanPham(LoiNghiepVuSanPham):
    pass


def lay_danh_muc_cong_khai():
    return repositories.lay_danh_muc_cong_khai()


def lay_danh_muc_quan_tri():
    return repositories.lay_danh_muc_quan_tri()


@transaction.atomic
def tao_danh_muc(du_lieu):
    ten_danh_muc = du_lieu["tendanhmuc"].strip()
    if repositories.ten_danh_muc_da_ton_tai(ten_danh_muc):
        raise LoiNghiepVuSanPham("Tên danh mục đã tồn tại.")
    return repositories.tao_danh_muc({"tendanhmuc": ten_danh_muc})


@transaction.atomic
def cap_nhat_danh_muc(danh_muc, du_lieu):
    ten_danh_muc = du_lieu.get("tendanhmuc", danh_muc.tendanhmuc).strip()
    if repositories.ten_danh_muc_da_ton_tai(ten_danh_muc, danh_muc.id):
        raise LoiNghiepVuSanPham("Tên danh mục đã tồn tại.")
    return repositories.luu_danh_muc(
        danh_muc,
        {"tendanhmuc": ten_danh_muc},
    )


@transaction.atomic
def xoa_danh_muc(danh_muc):
    repositories.bo_danh_muc_khoi_san_pham(danh_muc.id)
    repositories.xoa_danh_muc(danh_muc)


def lay_san_pham_cong_khai(tu_khoa=None, danh_muc_id=None):
    cac_tu_khoa = [
        (tu.strip(), unidecode(tu.strip()))
        for tu in (tu_khoa or "").replace(",", " ").split()
        if tu.strip()
    ]

    ma_danh_muc = None
    if danh_muc_id:
        try:
            ma_danh_muc = int(danh_muc_id)
        except (TypeError, ValueError):
            return repositories.lay_san_pham_cong_khai().none()

    return repositories.lay_san_pham_cong_khai(cac_tu_khoa, ma_danh_muc)


def lay_san_pham_quan_tri():
    return repositories.lay_san_pham_quan_tri()


def lay_san_pham_ban_chay(so_ngay=30, gioi_han=8):
    ket_qua_truy_van = repositories.lay_san_pham_ban_chay(so_ngay, gioi_han)
    san_pham_theo_id = repositories.lay_thong_tin_san_pham_ban_chay(
        [san_pham_id for san_pham_id, _ in ket_qua_truy_van]
    )
    return [
        {
            "sanpham": san_pham_theo_id[san_pham_id],
            "soluong_daban": int(tong_da_ban),
        }
        for san_pham_id, tong_da_ban in ket_qua_truy_van
        if san_pham_id in san_pham_theo_id
    ]


def _gan_danh_muc(du_lieu):
    du_lieu = dict(du_lieu)
    if "iddanhmuc" not in du_lieu:
        return du_lieu

    ma_danh_muc = du_lieu.pop("iddanhmuc")
    if ma_danh_muc is None:
        du_lieu["iddanhmuc"] = None
        return du_lieu

    danh_muc = repositories.lay_danh_muc_theo_id(ma_danh_muc)
    if danh_muc is None:
        raise LoiKhongTimThaySanPham("Không tìm thấy danh mục sản phẩm.")
    du_lieu["iddanhmuc"] = danh_muc
    return du_lieu


@transaction.atomic
def tao_san_pham(du_lieu):
    du_lieu = _gan_danh_muc(du_lieu)
    du_lieu["tensanpham_kodau"] = unidecode(du_lieu["tensanpham"])
    return repositories.tao_san_pham(du_lieu)


@transaction.atomic
def cap_nhat_san_pham(san_pham, du_lieu):
    du_lieu = _gan_danh_muc(du_lieu)
    if "tensanpham" in du_lieu:
        du_lieu["tensanpham_kodau"] = unidecode(du_lieu["tensanpham"])

    anh_cu = san_pham.hinh.name if "hinh" in du_lieu and san_pham.hinh else None
    san_pham = repositories.luu_san_pham(san_pham, du_lieu)
    if anh_cu and san_pham.hinh.name != anh_cu:
        transaction.on_commit(
            lambda: default_storage.delete(anh_cu),
            robust=True,
        )
    return san_pham


@transaction.atomic
def xoa_san_pham(san_pham):
    cac_ten_tep = repositories.lay_ten_tep_san_pham(san_pham)
    repositories.xoa_san_pham(san_pham)
    for ten_tep in cac_ten_tep:
        transaction.on_commit(
            lambda ten_tep=ten_tep: default_storage.delete(ten_tep),
            robust=True,
        )


def lay_anh_san_pham_quan_tri():
    return repositories.lay_anh_san_pham_quan_tri()


@transaction.atomic
def tao_anh_san_pham(du_lieu):
    du_lieu = dict(du_lieu)
    ma_san_pham = du_lieu.pop("idsanpham_id", du_lieu.pop("idsanpham", None))
    san_pham = repositories.lay_san_pham_theo_id(ma_san_pham)
    if san_pham is None:
        raise LoiKhongTimThaySanPham("Không tìm thấy sản phẩm.")
    du_lieu["idsanpham"] = san_pham
    return repositories.tao_anh_san_pham(du_lieu)


@transaction.atomic
def cap_nhat_anh_san_pham(anh, du_lieu):
    du_lieu = dict(du_lieu)
    ten_tep_cu = anh.hinh.name if "hinh" in du_lieu and anh.hinh else None
    if "idsanpham_id" in du_lieu or "idsanpham" in du_lieu:
        ma_san_pham = du_lieu.pop(
            "idsanpham_id", du_lieu.pop("idsanpham", None)
        )
        san_pham = repositories.lay_san_pham_theo_id(ma_san_pham)
        if san_pham is None:
            raise LoiKhongTimThaySanPham("Không tìm thấy sản phẩm.")
        du_lieu["idsanpham"] = san_pham

    anh = repositories.luu_anh_san_pham(anh, du_lieu)
    if ten_tep_cu and anh.hinh.name != ten_tep_cu:
        transaction.on_commit(
            lambda: default_storage.delete(ten_tep_cu),
            robust=True,
        )
    return anh


@transaction.atomic
def xoa_anh_san_pham(anh):
    ten_tep = anh.hinh.name if anh.hinh else None
    repositories.xoa_anh_san_pham(anh)
    if ten_tep:
        transaction.on_commit(
            lambda: default_storage.delete(ten_tep),
            robust=True,
        )
