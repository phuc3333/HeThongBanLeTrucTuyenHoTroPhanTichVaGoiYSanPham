from django.db import DatabaseError
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import (
    DangKySerializer,
    CapNhatThongTinCaNhanSerializer,
    DoiMatKhauSerializer,
    QuenMatKhauSerializer,
    DatLaiMatKhauSerializer,
)
from .services import (
    LoiKhongTimThayNguoiDung,
    LoiNguoiDung,
    LoiSaiMatKhau,
    LoiTaiKhoanChuaXacThuc,
    LoiXacThucTaiKhoan,
    LoiLienKetDatLaiMatKhau,
    LoiMatKhauKhongHopLe,
    dang_ky_tai_khoan,
    dang_nhap,
    lay_danh_sach_khach_hang_quan_tri,
    lay_thong_tin_khach_hang,
    xac_thuc_email,
    cap_nhat_thong_tin_khach_hang,
    doi_mat_khau,
    gui_yeu_cau_dat_lai_mat_khau,
    xac_nhan_dat_lai_mat_khau,
)


class DangNhapView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email")
        mat_khau = request.data.get("password")
        if not email or not mat_khau:
            return Response(
                {"loi": "Vui lòng nhập đầy đủ email và mật khẩu."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            du_lieu_dang_nhap = dang_nhap(email, mat_khau)
            return Response(du_lieu_dang_nhap, status=status.HTTP_200_OK)
        except LoiSaiMatKhau as loi:
            return Response(
                {"loi": str(loi)},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        except LoiTaiKhoanChuaXacThuc as loi:
            return Response(
                {"loi": str(loi)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except DatabaseError:
            return Response(
                {"loi": "Không thể đăng nhập lúc này. Vui lòng thử lại."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

class QuenMatKhauView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = QuenMatKhauSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        gui_yeu_cau_dat_lai_mat_khau(serializer.validated_data["email"])
        return Response({
            "detail": (
                "Nếu email tồn tại trong hệ thống, "
                "hướng dẫn đặt lại mật khẩu sẽ được gửi đến hộp thư"
            )
        })

class DatLaiMatKhauView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = DatLaiMatKhauSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        du_lieu = serializer.validated_data

        try:
            xac_nhan_dat_lai_mat_khau(
                du_lieu["maHoaId"],
                du_lieu["maXacThuc"],
                du_lieu["matKhauMoi"]
            )
            return Response({"detail": "Đặt lại mật khẩu thành công"})
        except LoiLienKetDatLaiMatKhau:
            return Response(
                {"detail": "Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn"},
                status=status.HTTP_400_BAD_REQUEST
            )
        except LoiMatKhauKhongHopLe as loi:
            return Response(
                {"matKhauMoi": loi.args[0]},
                status=status.HTTP_400_BAD_REQUEST
            )
        except DatabaseError:
            return Response(
                {"detail": "Không thể đặt lại mật khẩu lúc này"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

class DangKyView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = DangKySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            ket_qua = dang_ky_tai_khoan(serializer.validated_data)
            return Response(
                {
                    "thong_bao": (
                        "Đăng ký thành công! Vui lòng kiểm tra email để kích hoạt."
                    ),
                    "du_lieu": ket_qua["du_lieu"],
                },
                status=status.HTTP_201_CREATED,
            )
        except LoiNguoiDung as loi:
            return Response(
                {"email": [str(loi)]},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except DatabaseError:
            return Response(
                {"detail": "Không thể tạo tài khoản lúc này."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class XacThucEmailView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        ma_hoa_id = request.data.get("ma_hoa_id")
        ma_xac_thuc = request.data.get("ma_xac_thuc")
        if not ma_hoa_id or not ma_xac_thuc:
            return Response(
                {"loi": "Dữ liệu xác thực bị thiếu."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            thong_bao = xac_thuc_email(ma_hoa_id, ma_xac_thuc)
            return Response(
                {"thong_bao": thong_bao},
                status=status.HTTP_200_OK,
            )
        except LoiXacThucTaiKhoan as loi:
            return Response(
                {"loi": str(loi)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except DatabaseError:
            return Response(
                {"loi": "Không thể xác thực tài khoản lúc này."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


@api_view(["GET","PATCH"])
@permission_classes([IsAuthenticated])
def lay_thong_tin_ca_nhan(request):
    try:
        if request.method == "PATCH":
            serializer = CapNhatThongTinCaNhanSerializer(data = request.data)
            serializer.is_valid(raise_exception=True)
            thong_tin = cap_nhat_thong_tin_khach_hang(request.user.id, serializer.validated_data)
            return Response(thong_tin, status=status.HTTP_200_OK)
        thong_tin = lay_thong_tin_khach_hang(request.user.id)
        return Response(thong_tin)
    except LoiKhongTimThayNguoiDung as loi:
        return Response(
            {"detail": str(loi)},
            status=status.HTTP_404_NOT_FOUND,
        )
    except DatabaseError:
        return Response(
            {"detail": "Không thể tải thông tin khách hàng lúc này."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )
    
class DoiMatKhauView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        serializer = DoiMatKhauSerializer(data=request.data, context={"user": request.user})
        serializer.is_valid(raise_exception=True)
        du_lieu = serializer.validated_data
        try:
            doi_mat_khau(
                request.user,
                du_lieu["matKhauHienTai"],
                du_lieu["matKhauMoi"],
            )
            return Response({"detail": "Đổi mật khẩu thành công"})
        except LoiSaiMatKhau as loi:
            return Response(
                {"detail": str(loi)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except DatabaseError:
            return Response(
                {"detail": "Không thể đổi mật khẩu lúc này."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        
class QuanLyKhachHangView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        try:
            return Response(lay_danh_sach_khach_hang_quan_tri())
        except DatabaseError:
            return Response(
                {"detail": "Không thể tải danh sách khách hàng lúc này."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
