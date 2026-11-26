from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.pagination import PageNumberPagination
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response

from . import services
from .serializers import (
    DanhMucAdminSerializer,
    DanhMucKhachHangSerializer,
    HinhAnhSanPhamSerializer,
    SanPhamAdminSerializer,
    SanPhamKhachHangSerializer,
)


class DanhMucAdminViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUser]
    serializer_class = DanhMucAdminSerializer

    def get_queryset(self):
        return services.lay_danh_muc_quan_tri()

    def perform_create(self, serializer):
        try:
            serializer.instance = services.tao_danh_muc(
                serializer.validated_data
            )
        except services.LoiNghiepVuSanPham as loi:
            raise ValidationError({"tendanhmuc": [str(loi)]}) from loi

    def perform_update(self, serializer):
        try:
            serializer.instance = services.cap_nhat_danh_muc(
                serializer.instance,
                serializer.validated_data,
            )
        except services.LoiNghiepVuSanPham as loi:
            raise ValidationError({"tendanhmuc": [str(loi)]}) from loi

    def perform_destroy(self, instance):
        services.xoa_danh_muc(instance)


class DanhMucKhachHangViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    serializer_class = DanhMucKhachHangSerializer

    def get_queryset(self):
        return services.lay_danh_muc_cong_khai()


class HinhAnhSanPhamViewSet(viewsets.ModelViewSet):
    serializer_class = HinhAnhSanPhamSerializer
    permission_classes = [permissions.IsAdminUser]
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        return services.lay_anh_san_pham_quan_tri()

    def perform_create(self, serializer):
        try:
            serializer.instance = services.tao_anh_san_pham(
                serializer.validated_data
            )
        except services.LoiNghiepVuSanPham as loi:
            raise ValidationError({"idsanpham": [str(loi)]}) from loi

    def perform_update(self, serializer):
        try:
            serializer.instance = services.cap_nhat_anh_san_pham(
                serializer.instance,
                serializer.validated_data,
            )
        except services.LoiNghiepVuSanPham as loi:
            raise ValidationError({"idsanpham": [str(loi)]}) from loi

    def perform_destroy(self, instance):
        services.xoa_anh_san_pham(instance)


class SanPhamKhachHangViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    serializer_class = SanPhamKhachHangSerializer

    class PhanTrangSanPham(PageNumberPagination):
        page_size = 16
        page_size_query_param = "page_size"
        max_page_size = 48

    pagination_class = PhanTrangSanPham

    def get_queryset(self):
        queryset = services.lay_san_pham_cong_khai(
            self.request.query_params.get("q"),
            self.request.query_params.get("danhmuc"),
        )
        sap_xep = self.request.query_params.get("sapxep", "moi_nhat")
        if sap_xep == "gia_tang":
            return queryset.order_by("gia", "-id")
        if sap_xep == "gia_giam":
            return queryset.order_by("-gia", "-id")
        return queryset.order_by("-id")

    @action(detail=False, methods=["get"], url_path="ban-chay")
    def ban_chay(self, request):
        danh_sach = services.lay_san_pham_ban_chay()
        return Response([
            {
                **SanPhamKhachHangSerializer(
                    item["sanpham"], context={"request": request}
                ).data,
                "soluong_daban": item["soluong_daban"],
            }
            for item in danh_sach
        ])


class SanPhamAdminViewSet(viewsets.ModelViewSet):
    serializer_class = SanPhamAdminSerializer
    permission_classes = [IsAdminUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        return services.lay_san_pham_quan_tri()

    def perform_create(self, serializer):
        try:
            serializer.instance = services.tao_san_pham(
                serializer.validated_data
            )
        except services.LoiNghiepVuSanPham as loi:
            raise ValidationError({"iddanhmuc": [str(loi)]}) from loi

    def perform_update(self, serializer):
        try:
            serializer.instance = services.cap_nhat_san_pham(
                serializer.instance,
                serializer.validated_data,
            )
        except services.LoiNghiepVuSanPham as loi:
            raise ValidationError({"iddanhmuc": [str(loi)]}) from loi

    def perform_destroy(self, instance):
        services.xoa_san_pham(instance)
