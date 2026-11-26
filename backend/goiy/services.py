import pandas as pd
from mlxtend.frequent_patterns import apriori, association_rules
from mlxtend.preprocessing import TransactionEncoder

from . import repositories


NGUONG_SUPPORT = 0.01
NGUONG_CONFIDENCE = 0.3


class ChuaCoDonDaGiao(Exception):
    pass


def tinh_luat_goi_y(gio_hang):
    ma_hoa_gio_hang = TransactionEncoder()
    du_lieu_da_ma_hoa = ma_hoa_gio_hang.fit(gio_hang).transform(gio_hang)
    bang_gio_hang = pd.DataFrame(
        du_lieu_da_ma_hoa,
        columns=ma_hoa_gio_hang.columns_,
    )

    tap_pho_bien = apriori(
        bang_gio_hang,
        min_support=NGUONG_SUPPORT,
        use_colnames=True,
        max_len=2,
    )
    if tap_pho_bien.empty or not any(
        len(tap_san_pham) == 2 for tap_san_pham in tap_pho_bien["itemsets"]
    ):
        return []

    cac_luat = association_rules(
        tap_pho_bien,
        metric="confidence",
        min_threshold=NGUONG_CONFIDENCE,
    )
    cac_luat = cac_luat[
        (cac_luat["antecedents"].apply(len) == 1)
        & (cac_luat["consequents"].apply(len) == 1)
    ]

    return [
        (
            int(next(iter(luat.antecedents))),
            int(next(iter(luat.consequents))),
            round(float(luat.support), 6),
            round(float(luat.confidence), 6),
            round(float(luat.lift), 6),
        )
        for luat in cac_luat.itertuples(index=False)
    ]


def cap_nhat_luat_goi_y():
    gio_hang = repositories.lay_gio_hang_don_da_giao()
    if not gio_hang:
        raise ChuaCoDonDaGiao

    danh_sach_luat = tinh_luat_goi_y(gio_hang)
    repositories.thay_the_luat_goi_y(danh_sach_luat)

    cac_ma_san_pham = {
        ma_san_pham
        for ma_san_pham_a, ma_san_pham_b, *_ in danh_sach_luat
        for ma_san_pham in (ma_san_pham_a, ma_san_pham_b)
    }
    ten_san_pham_theo_id = repositories.lay_thong_tin_san_pham(cac_ma_san_pham)
    cac_luat = [
        {
            "san_pham": {"id": ma_san_pham_a, "ten": ten_san_pham_theo_id.get(ma_san_pham_a, f"Sản phẩm #{ma_san_pham_a}")},
            "goi_y": {"id": ma_san_pham_b, "ten": ten_san_pham_theo_id.get(ma_san_pham_b, f"Sản phẩm #{ma_san_pham_b}")},
            "support": support,
            "confidence": confidence,
            "lift": lift,
        }
        for ma_san_pham_a, ma_san_pham_b, support, confidence, lift in danh_sach_luat
    ]

    return {
        "so_gio": len(gio_hang),
        "so_luat": len(danh_sach_luat),
        "min_support": NGUONG_SUPPORT,
        "min_confidence": NGUONG_CONFIDENCE,
        "danh_sach_luat": cac_luat,
    }


def lay_goi_y_cho_san_pham(san_pham_id):
    danh_sach_luat = repositories.lay_luat_theo_san_pham(san_pham_id)
    cac_san_pham_goi_y = [luat[0] for luat in danh_sach_luat]
    san_pham_theo_id = repositories.lay_san_pham_con_kinh_doanh(
        cac_san_pham_goi_y
    )

    return [
        {
            "sanpham": san_pham_theo_id.get(san_pham_goi_y_id),
            "support": float(support),
            "confidence": float(confidence),
            "lift": float(lift),
        }
        for san_pham_goi_y_id, support, confidence, lift in danh_sach_luat
        if san_pham_goi_y_id in san_pham_theo_id
    ]
