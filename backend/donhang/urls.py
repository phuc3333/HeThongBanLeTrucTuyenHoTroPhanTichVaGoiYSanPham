from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DonHangKhachHangViewSet, DonHangAdminViewSet, ThongKe, VNPayReturnView, TaoThanhToanVNPayView

router = DefaultRouter()
router.register("donhang", DonHangKhachHangViewSet, basename="donhang")
router.register("admin/donhang", DonHangAdminViewSet, basename="donhangadmin")

urlpatterns = [
    path("thanhtoan/vnpay/<int:order_id>/", TaoThanhToanVNPayView.as_view(), name="tao_vnpay"),
    path("thanhtoan/vnpay-return/", VNPayReturnView.as_view(), name="vnpay_return"),
    path("admin/thongke/", ThongKe.as_view(), name="thongke"),
    path("", include(router.urls))
    ]
