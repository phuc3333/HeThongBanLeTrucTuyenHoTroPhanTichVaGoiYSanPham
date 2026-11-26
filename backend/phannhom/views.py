from django.db import DatabaseError
from rest_framework import status
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from .services import ap_dung_phan_nhom, lay_ket_qua_phan_nhom_da_luu


class CapNhatPhanNhomView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request):
        try:
            ket_qua = ap_dung_phan_nhom()
        except ValueError as loi:
            return Response({"detail": str(loi)}, status=status.HTTP_400_BAD_REQUEST)
        except DatabaseError:
            return Response(
                {"detail": "Không thể lưu kết quả phân nhóm lúc này."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        return Response({
            "thong_bao": "Đã cập nhật phân nhóm khách hàng.",
            **ket_qua,
        })


class KetQuaPhanNhomView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        try:
            return Response(lay_ket_qua_phan_nhom_da_luu())
        except DatabaseError:
            return Response(
                {"detail": "Không thể tải kết quả phân nhóm lúc này."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
