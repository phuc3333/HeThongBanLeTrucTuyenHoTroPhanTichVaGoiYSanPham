from rest_framework.routers import DefaultRouter

from .views import GioHangViewSet, ChiTietGioHangViewSet

router = DefaultRouter()
router.register("chitiet", ChiTietGioHangViewSet, basename="chitietgiohang",)
router.register("", GioHangViewSet, basename="giohang",)

urlpatterns = router.urls
