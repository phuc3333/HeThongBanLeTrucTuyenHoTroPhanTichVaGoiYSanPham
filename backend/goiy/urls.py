from django.urls import path

from .views import CapNhatGoiYView, GoiYSanPhamView

urlpatterns = [
    path("cap-nhat/", CapNhatGoiYView.as_view(), name="cap-nhat-goiy"),
    path("sanpham/<int:product_id>/", GoiYSanPhamView.as_view(), name="goiy-sanpham"),
]
