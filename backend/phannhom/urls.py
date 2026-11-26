from django.urls import path

from .views import CapNhatPhanNhomView, KetQuaPhanNhomView


urlpatterns = [
    path("cap-nhat/", CapNhatPhanNhomView.as_view(), name="cap-nhat-phan-nhom"),
    path("ket-qua/", KetQuaPhanNhomView.as_view(), name="ket-qua-phan-nhom"),
]
