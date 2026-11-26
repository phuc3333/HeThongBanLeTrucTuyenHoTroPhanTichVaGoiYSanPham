from django.urls import path

from .views import (
    DanhSachShipperView,
    DonHangCuaShipperView,
    HoanTatGiaoHangView,
    PhanCongShipperView,
    BaoCaoGiaoThatBaiView,
    LichSuGiaoThatBaiShipperView,
)


urlpatterns = [
    path("admin/shipper/", DanhSachShipperView.as_view()),
    path("admin/donhang/<int:don_hang_id>/phan-cong/", PhanCongShipperView.as_view()),
    path("cua-toi/", DonHangCuaShipperView.as_view()),
    path("lich-su-that-bai/", LichSuGiaoThatBaiShipperView.as_view()),
    path("<int:don_hang_id>/hoan-tat/", HoanTatGiaoHangView.as_view()),
    path("<int:don_hang_id>/that-bai/", BaoCaoGiaoThatBaiView.as_view()),
]
