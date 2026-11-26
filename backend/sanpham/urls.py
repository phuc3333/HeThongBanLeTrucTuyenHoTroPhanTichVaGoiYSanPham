from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import DanhMucKhachHangViewSet, DanhMucAdminViewSet, SanPhamAdminViewSet, SanPhamKhachHangViewSet, HinhAnhSanPhamViewSet

router = DefaultRouter()
router.register("danhmuc", DanhMucKhachHangViewSet, basename="danhmuckhachhang")
router.register("sanpham", SanPhamKhachHangViewSet, basename="sanphamkhachhang")
router.register("hinhanhsanpham", HinhAnhSanPhamViewSet, basename="hinhanhsanpham")

router.register("admin/danhmuc", DanhMucAdminViewSet, basename="danhmucadmin")
router.register("admin/sanpham", SanPhamAdminViewSet, basename="sanphamadmin")

urlpatterns = [
    path('', include(router.urls)),
]
