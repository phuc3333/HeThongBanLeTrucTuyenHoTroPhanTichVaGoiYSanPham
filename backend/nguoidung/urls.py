from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    DangKyView,
    DangNhapView,
    QuanLyKhachHangView,
    XacThucEmailView,
    lay_thong_tin_ca_nhan,
    DoiMatKhauView,
    DatLaiMatKhauView,
    QuenMatKhauView,
)

urlpatterns = [
    path("dangky/", DangKyView.as_view(), name="dangky"),
    path("dang-nhap/", DangNhapView.as_view(), name="dangnhap"),
    path("lam-moi-token/", TokenRefreshView.as_view(), name="lam-moi-token"),
    path("thong-tin-ca-nhan/", lay_thong_tin_ca_nhan, name="thong-tin-ca-nhan"),
    path("doi-mat-khau/", DoiMatKhauView.as_view(), name="doi-mat-khau"),
    path("quen-mat-khau/", QuenMatKhauView.as_view(), name="quen-mat-khau"),
    path("dat-lai-mat-khau/", DatLaiMatKhauView.as_view(), name="dat-lai-mat-khau"),
    path("admin/khachhang/", QuanLyKhachHangView.as_view(), name="admin-khachhang"),
    path("xacthuc/", XacThucEmailView.as_view(), name="xacthuc"),
]
