from django.db import DatabaseError
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from sanpham.serializers import SanPhamKhachHangSerializer

from .services import (
    ChuaCoDonDaGiao,
    cap_nhat_luat_goi_y,
    lay_goi_y_cho_san_pham,
)


class CapNhatGoiYView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request):
        try:
            ket_qua = cap_nhat_luat_goi_y()
        except ChuaCoDonDaGiao:
            return Response(
                {"detail": "Chưa có đơn đã giao để phân tích gợi ý."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except DatabaseError:
            return Response(
                {"detail": "Không thể đọc hoặc cập nhật dữ liệu gợi ý."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        if ket_qua["so_luat"] == 0:
            return Response(
                {
                    "detail": (
                        "Chưa tìm thấy luật đạt ngưỡng Support và Confidence "
                        "hiện tại."
                    ),
                    **ket_qua,
                },
                status=status.HTTP_200_OK,
            )

        return Response({"detail": "Đã cập nhật luật gợi ý.", **ket_qua})


class GoiYSanPhamView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, product_id):
        try:
            danh_sach_goi_y = lay_goi_y_cho_san_pham(product_id)
        except DatabaseError:
            return Response(
                {"detail": "Không thể tải gợi ý sản phẩm lúc này."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        ket_qua = [
            {
                **goi_y,
                "sanpham": SanPhamKhachHangSerializer(
                    goi_y["sanpham"],
                    context={"request": request},
                ).data,
            }
            for goi_y in danh_sach_goi_y
        ]
        return Response(ket_qua)
