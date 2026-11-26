from decimal import Decimal

import numpy as np
from django.db import transaction
from django.db.models import Avg, Count, Sum
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

from donhang.models import ChiTietDonHang, DonHang
from phannhom.models import NhomKhachHang, PhanNhomKhachHang


SO_NHOM_MAC_DINH = 3


def lay_du_lieu_mua_hang_khach():
    don_hang_da_giao = DonHang.objects.filter(
        trangthai=DonHang.TrangThaiDonHang.DA_GIAO
    )

    thong_tin_don_hang = don_hang_da_giao.values(
        "idkhachhang_id"
    ).annotate(
        so_don=Count("id"),
        tong_chi_tieu=Sum("tongtien"),
    )

    tong_so_luong_theo_khach = dict(
        ChiTietDonHang.objects.filter(
            iddonhang__trangthai=DonHang.TrangThaiDonHang.DA_GIAO
        )
        .values("iddonhang__idkhachhang_id")
        .annotate(tong_so_luong=Sum("soluong"))
        .values_list("iddonhang__idkhachhang_id", "tong_so_luong")
    )

    du_lieu_khach = []
    for thong_tin_don in thong_tin_don_hang:
        id_khach_hang = thong_tin_don["idkhachhang_id"]
        du_lieu_khach.append({
            "idkhachhang": id_khach_hang,
            "so_don": int(thong_tin_don["so_don"] or 0),
            "tong_so_luong": int(
                tong_so_luong_theo_khach.get(id_khach_hang) or 0
            ),
            "tong_chi_tieu": float(thong_tin_don["tong_chi_tieu"] or 0),
        })

    return du_lieu_khach


def tao_ma_tran_mua_hang(du_lieu_khach):
    ma_tran = np.array([
        [
            khach_hang["so_don"],
            khach_hang["tong_so_luong"],
            khach_hang["tong_chi_tieu"],
        ]
        for khach_hang in du_lieu_khach
    ], dtype=float)

    return ma_tran


def chuan_hoa_ma_tran(ma_tran):
    scaler = StandardScaler()
    ma_tran_chuan_hoa = scaler.fit_transform(ma_tran)

    return scaler, ma_tran_chuan_hoa


def ap_dung_phan_nhom():
    du_lieu_khach = lay_du_lieu_mua_hang_khach()
    if len(du_lieu_khach) < SO_NHOM_MAC_DINH:
        raise ValueError(
            f"Cần ít nhất {SO_NHOM_MAC_DINH} khách có đơn đã giao để phân nhóm."
        )

    ma_tran = tao_ma_tran_mua_hang(du_lieu_khach)
    _, ma_tran_chuan_hoa = chuan_hoa_ma_tran(ma_tran)

    mo_hinh = KMeans(
        n_clusters=SO_NHOM_MAC_DINH,
        random_state=42,
        n_init=10,
    )
    nhan_nhom = mo_hinh.fit_predict(ma_tran_chuan_hoa)

    thu_tu_nhom = sorted(
        range(SO_NHOM_MAC_DINH),
        key=lambda nhan: ma_tran[nhan_nhom == nhan, 2].mean(),
    )

    with transaction.atomic():
        PhanNhomKhachHang.objects.all().delete()
        NhomKhachHang.objects.all().delete()

        nhom_theo_nhan = {}
        for thu_tu, nhan in enumerate(thu_tu_nhom, start=1):
            du_lieu_trong_nhom = ma_tran[nhan_nhom == nhan]
            trung_binh = du_lieu_trong_nhom.mean(axis=0)

            nhom_theo_nhan[nhan] = NhomKhachHang.objects.create(
                tennhom=f"Nhóm {thu_tu}",
                sodon_trungbinh=Decimal(str(trung_binh[0])).quantize(
                    Decimal("0.01")
                ),
                soluong_trungbinh=Decimal(str(trung_binh[1])).quantize(
                    Decimal("0.01")
                ),
                chitieutb=Decimal(str(trung_binh[2])).quantize(
                    Decimal("0.01")
                ),
            )

        cac_ket_qua_can_luu = [
            PhanNhomKhachHang(
                idkhachhang_id=khach_hang["idkhachhang"],
                idnhom=nhom_theo_nhan[int(nhan_nhom[vi_tri])],
                sodon=khach_hang["so_don"],
                tongsoluong=khach_hang["tong_so_luong"],
                tongchitieu=Decimal(str(khach_hang["tong_chi_tieu"])).quantize(
                    Decimal("0.01")
                ),
            )
            for vi_tri, khach_hang in enumerate(du_lieu_khach)
        ]
        PhanNhomKhachHang.objects.bulk_create(cac_ket_qua_can_luu)

    return {
        "so_nhom": SO_NHOM_MAC_DINH,
        "so_khach_duoc_phan_nhom": len(cac_ket_qua_can_luu),
    }


def lay_ket_qua_phan_nhom_da_luu():
    cac_nhom = list(
        NhomKhachHang.objects.annotate(
            so_khach=Count("cac_khach_hang__id"),
            sodon_trungbinh_luu=Avg("cac_khach_hang__sodon"),
            soluong_trungbinh_luu=Avg("cac_khach_hang__tongsoluong"),
            chitieutb_luu=Avg("cac_khach_hang__tongchitieu"),
        ).order_by("id")
    )

    if not cac_nhom:
        return {"da_phan_nhom": False, "so_nhom": 0, "so_khach": 0, "cac_nhom": []}

    return {
        "da_phan_nhom": True,
        "so_nhom": len(cac_nhom),
        "so_khach": sum(nhom.so_khach for nhom in cac_nhom),
        "cac_nhom": [
            {
                "id": nhom.id,
                "ten_nhom": nhom.tennhom,
                "so_khach": nhom.so_khach,
                "trung_binh": {
                    "so_don": round(float(nhom.sodon_trungbinh_luu or 0), 2),
                    "tong_so_luong": round(
                        float(nhom.soluong_trungbinh_luu or 0), 2
                    ),
                    "tong_chi_tieu": round(
                        float(nhom.chitieutb_luu or 0), 2
                    ),
                },
            }
            for nhom in cac_nhom
        ],
    }
