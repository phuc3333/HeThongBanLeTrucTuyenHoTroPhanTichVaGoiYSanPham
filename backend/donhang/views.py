from django.db import DatabaseError
from rest_framework import mixins, status, viewsets
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.permissions import IsAdminUser, IsAuthenticated
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.decorators import APIView, action
from .serializers import (
    DonHangSerializer,
    CapNhatTrangThaiDonHangSerializer,
    DatHangSerializer,
)
from .vnpay import check_vnpay_signature
from .services import (
    LoiNghiepVu,
    LoiKhongTimThay,
    dat_hang_cho_nguoi_dung,
    lay_lich_su_don_hang,
    lay_don_hang_quan_tri,
    cap_nhat_trang_thai_don_hang,
    lay_thong_ke_quan_tri,
    huy_don_giao_that_bai,
    tao_link_vnpay,
    ghi_nhan_vnpay_thanh_cong,
    ghi_nhan_vnpay_that_bai,
    huy_don_hang,
)

class DonHangKhachHangViewSet(viewsets.ViewSet):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    @action(detail=True, methods=["post"], url_path="huy")
    def huy(self, request, pk=None):
        try:
            huy_don_hang(pk, request.user.id)
            return Response({"detail": "Đã hủy đơn hàng."}, status=status.HTTP_200_OK)
        except LoiKhongTimThay as e:
            return Response({"detail": str(e)}, status=status.HTTP_404_NOT_FOUND)
        except LoiNghiepVu as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except DatabaseError:
            return Response({"detail": "Không thể hủy đơn lúc này."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def create(self, request):
        serializer = DatHangSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        du_lieu = serializer.validated_data
        try:
            don_hang = dat_hang_cho_nguoi_dung(
                request.user.id,
                du_lieu["hoTen"],
                du_lieu["sdt"],
                du_lieu["diaChi"],
                du_lieu["phuongthuc"],
            )
            return Response({
                "detail": "Đặt hàng thành công.",
                "id_donhang": don_hang.id,
                "phuongthuc": du_lieu["phuongthuc"],
            }, status=status.HTTP_201_CREATED)
        except LoiKhongTimThay as e:
            return Response({"detail": str(e)}, status=status.HTTP_404_NOT_FOUND)
        except LoiNghiepVu as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except DatabaseError:
            return Response(
                {"detail": "Không thể lưu đơn hàng lúc này. Vui lòng thử lại sau."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

    def list(self, request):
        try:
            don_hang_list = lay_lich_su_don_hang(request.user.id)
            serializer = DonHangSerializer(
                don_hang_list,
                many=True,
                context={"request": request},
            )
            return Response(serializer.data, status=status.HTTP_200_OK)

        except LoiKhongTimThay as e:
            return Response({"detail": str(e)}, status=status.HTTP_404_NOT_FOUND)
        except DatabaseError:
            return Response(
                {"detail": "Không thể tải lịch sử đơn hàng lúc này."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

class DonHangAdminViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = DonHangSerializer
    permission_classes = [permissions.IsAdminUser]

    def get_queryset(self):
        return lay_don_hang_quan_tri()

    @action(detail=True, methods=["patch"], url_path="capnhattrangthai")
    def cap_nhat_trang_thai(self, request, pk=None):
        serializer = CapNhatTrangThaiDonHangSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        trang_thai = serializer.validated_data["trangthai"]

        try:
            cap_nhat_trang_thai_don_hang(pk, trang_thai)
        except LoiKhongTimThay as e:
            return Response(
                {"loi": str(e)},
                status=status.HTTP_404_NOT_FOUND,
            )
        except LoiNghiepVu as e:
            return Response(
                {"loi": str(e)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except DatabaseError:
            return Response(
                {"loi": "Không thể cập nhật đơn hàng lúc này."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        return Response({
            "thong_bao": "Cập nhật trạng thái thành công.",
            "trangthai": trang_thai,
        })

    @action(detail=True, methods=["post"], url_path="huy-giao-that-bai")
    def huy_giao_that_bai(self, request, pk=None):
        try:
            don_hang, can_hoan_tien = huy_don_giao_that_bai(pk)
        except LoiKhongTimThay as loi:
            return Response(
                {"detail": str(loi)},
                status=status.HTTP_404_NOT_FOUND,
            )
        except LoiNghiepVu as loi:
            return Response(
                {"detail": str(loi)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except DatabaseError:
            return Response(
                {"detail": "Không thể hủy đơn giao thất bại lúc này."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        return Response({
            "detail": "Đã hủy đơn giao thất bại và hoàn lại tồn kho.",
            "trangthai": don_hang.trangthai,
            "can_hoan_tien": can_hoan_tien,
        })

class ThongKe(APIView):
    permission_classes = [IsAdminUser]
    def get(self, request):
        try:
            return Response(lay_thong_ke_quan_tri())
        except DatabaseError:
            return Response(
                {"detail": "Không thể tải số liệu thống kê lúc này."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

class TaoThanhToanVNPayView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, order_id):
        try:
            payment_url = tao_link_vnpay(request, order_id, request.user.id)
            return Response({'payUrl': payment_url}, status=status.HTTP_200_OK)
        except LoiKhongTimThay as e:
            return Response({'detail': str(e)}, status=status.HTTP_404_NOT_FOUND)
        except LoiNghiepVu as e:
            return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except DatabaseError:
            return Response(
                {'detail': 'Không thể tạo yêu cầu thanh toán lúc này.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

class VNPayReturnView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        if not check_vnpay_signature(request.GET):
            return Response(
                {'detail': 'Dữ liệu không hợp lệ (sai chữ ký)'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        ma_yeu_cau = request.GET.get('vnp_TxnRef', '')
        try:
            order_id = int(ma_yeu_cau.split('_', 1)[0])
        except (TypeError, ValueError):
            return Response(
                {'detail': 'Mã giao dịch không hợp lệ.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        giao_dich_thanh_cong = (
            request.GET.get('vnp_ResponseCode') == '00'
            and request.GET.get('vnp_TransactionStatus') == '00'
        )
        try:
            if not giao_dich_thanh_cong:
                ket_qua = ghi_nhan_vnpay_that_bai(order_id, ma_yeu_cau)
                return Response({
                    'success': False,
                    'retry_allowed': ket_qua['retry_allowed'],
                    'message': ket_qua['message'],
                })

            thong_bao = ghi_nhan_vnpay_thanh_cong(
                order_id,
                ma_yeu_cau,
                request.GET.get('vnp_TransactionNo'),
                request.GET.get('vnp_Amount'),
            )
            return Response({
                'success': True,
                'message': thong_bao,
            })
        except LoiKhongTimThay as e:
            return Response({'detail': str(e)}, status=status.HTTP_404_NOT_FOUND)
        except LoiNghiepVu as e:
            return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except DatabaseError:
            return Response(
                {'detail': 'Không thể ghi nhận kết quả thanh toán lúc này.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
