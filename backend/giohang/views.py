from django.db import DatabaseError
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .serializers import (
    CapNhatSoLuongGioSerializer,
    ChiTietGioHangSerializer,
    GioHangSerializer,
    ThemVaoGioSerializer,
)
from .services import (
    LoiGioHang,
    LoiKhongTimThay,
    cap_nhat_so_luong,
    lay_gio_hang,
    them_vao_gio,
    xoa_khoi_gio,
)


class GioHangViewSet(viewsets.GenericViewSet):
    serializer_class = GioHangSerializer
    permission_classes = [permissions.IsAuthenticated]

    def list(self, request):
        try:
            gio_hang_list = lay_gio_hang(request.user.id)
            serializer = self.get_serializer(gio_hang_list, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except LoiKhongTimThay as e:
            return Response(
                {"detail": str(e)},
                status=status.HTTP_404_NOT_FOUND,
            )
        except DatabaseError:
            return Response(
                {"detail": "Không thể tải giỏ hàng lúc này."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

    @action(detail=False, methods=["post"], url_path="them")
    def them_vao_gio(self, request):
        serializer = ThemVaoGioSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            them_vao_gio(
                request.user.id,
                serializer.validated_data["idsanpham"],
                serializer.validated_data["soluong"],
            )
            return Response(
                {"message": "Thêm vào giỏ hàng thành công!"},
                status=status.HTTP_200_OK,
            )
        except LoiKhongTimThay as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_404_NOT_FOUND,
            )
        except LoiGioHang as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except DatabaseError:
            return Response(
                {"error": "Không thể cập nhật giỏ hàng lúc này."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class ChiTietGioHangViewSet(viewsets.GenericViewSet):
    serializer_class = ChiTietGioHangSerializer
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=True, methods=["patch"], url_path="capnhat")
    def cap_nhat_so_luong(self, request, pk=None):
        serializer = CapNhatSoLuongGioSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            ket_qua = cap_nhat_so_luong(
                request.user.id,
                pk,
                serializer.validated_data["soluong"],
            )
            return Response(
                {"detail": "Cập nhật thành công", **ket_qua},
                status=status.HTTP_200_OK,
            )
        except LoiKhongTimThay as e:
            return Response(
                {"detail": str(e)},
                status=status.HTTP_404_NOT_FOUND,
            )
        except DatabaseError:
            return Response(
                {"detail": "Không thể cập nhật giỏ hàng lúc này."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

    @action(detail=True, methods=["delete"], url_path="xoa")
    def xoa_item(self, request, pk=None):
        try:
            xoa_khoi_gio(request.user.id, pk)
            return Response(
                {"detail": "Xóa thành công"},
                status=status.HTTP_200_OK,
            )
        except LoiKhongTimThay as e:
            return Response(
                {"detail": str(e)},
                status=status.HTTP_404_NOT_FOUND,
            )
        except DatabaseError:
            return Response(
                {"detail": "Không thể cập nhật giỏ hàng lúc này."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
