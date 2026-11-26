from django.db import DatabaseError
from rest_framework import status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from .permissions import Shipper
from .serializers import (
    GiaoHangSerializer,
    HoanTatGiaoHangSerializer,
    PhanCongShipperSerializer,
    ShipperSerializer,
    BaoCaoGiaoThatBaiSerializer,
    LichSuGiaoThatBaiSerializer,
)
from .services import (
    LoiGiaoHang,
    LoiKhongTimThay,
    hoan_tat_giao_hang,
    lay_danh_sach_don_cua_shipper,
    lay_danh_sach_shipper,
    phan_cong_shipper,
    bao_cao_giao_that_bai,
    lay_lich_su_that_bai_cua_shipper,
)


class DanhSachShipperView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        try:
            shippers = lay_danh_sach_shipper()
            return Response(ShipperSerializer(shippers, many=True).data)
        except DatabaseError:
            return Response(
                {"detail": "Không thể tải danh sách shipper."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class PhanCongShipperView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, don_hang_id):
        serializer = PhanCongShipperSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            don_hang = phan_cong_shipper(
                don_hang_id,
                serializer.validated_data["idshipper"],
            )
            return Response({
                "detail": "Đã phân công shipper.",
                "trangthai": don_hang.trangthai,
            })
        except LoiKhongTimThay as loi:
            return Response(
                {"detail": str(loi)},
                status=status.HTTP_404_NOT_FOUND,
            )
        except LoiGiaoHang as loi:
            return Response(
                {"detail": str(loi)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except DatabaseError:
            return Response(
                {"detail": "Không thể phân công shipper lúc này."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class DonHangCuaShipperView(APIView):
    permission_classes = [Shipper]

    def get(self, request):
        try:
            don_giao = lay_danh_sach_don_cua_shipper(request.user.id)
            du_lieu = GiaoHangSerializer(
                don_giao,
                many=True,
                context={"request": request},
            ).data
            return Response(du_lieu)
        except DatabaseError:
            return Response(
                {"detail": "Không thể tải danh sách đơn được giao."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class LichSuGiaoThatBaiShipperView(APIView):
    permission_classes = [Shipper]

    def get(self, request):
        try:
            lich_su = lay_lich_su_that_bai_cua_shipper(request.user.id)
            du_lieu = LichSuGiaoThatBaiSerializer(
                lich_su,
                many=True,
                context={"request": request},
            ).data
            return Response(du_lieu)
        except DatabaseError:
            return Response(
                {"detail": "Không thể tải lịch sử giao thất bại."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class HoanTatGiaoHangView(APIView):
    permission_classes = [Shipper]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request, don_hang_id):
        serializer = HoanTatGiaoHangSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            don_hang = hoan_tat_giao_hang(
                don_hang_id=don_hang_id,
                shipper_id=request.user.id,
                anh_xac_nhan=serializer.validated_data.get("anhxacnhan"),
                ghi_chu=serializer.validated_data.get("ghichu", ""),
            )
            return Response({
                "detail": "Đã cập nhật đơn hàng thành đã giao.",
                "trangthai": don_hang.trangthai,
            })
        except LoiKhongTimThay as loi:
            return Response(
                {"detail": str(loi)},
                status=status.HTTP_404_NOT_FOUND,
            )
        except LoiGiaoHang as loi:
            return Response(
                {"detail": str(loi)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except DatabaseError:
            return Response(
                {"detail": "Không thể hoàn tất giao hàng lúc này."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

class BaoCaoGiaoThatBaiView(APIView):
    permission_classes = [Shipper]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request, don_hang_id):
        serializer = BaoCaoGiaoThatBaiSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        try:
            don_hang = bao_cao_giao_that_bai(
                don_hang_id=don_hang_id,
                shipper_id=request.user.id,
                lydo=serializer.validated_data["lydo"],
                ghichu=serializer.validated_data.get("ghichu", ""),
                anhbangchung=serializer.validated_data.get("anhbangchung")
            )
            return Response({
                "detail": "Đã ghi nhận giao hàng không thành công.",
                "trangthai": don_hang.trangthai,
            })
        except LoiKhongTimThay as loi:
            return Response(
                {"detail": str(loi)},
                status=status.HTTP_404_NOT_FOUND,
            )
        except LoiGiaoHang as loi:
            return Response(
                {"detail": str(loi)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except DatabaseError:
            return Response(
                {"detail": "Không thể ghi nhận giao hàng thất bại lúc này."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
