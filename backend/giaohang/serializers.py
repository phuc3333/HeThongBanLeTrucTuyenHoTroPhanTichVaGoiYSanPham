from rest_framework import serializers
from donhang.models import DonHang
from donhang.serializers import ChiTietDonHangSerializer, ThanhToanSerializer
from nguoidung.models import User

from .models import GiaoHang, LichSuGiaoThatBai

class PhanCongShipperSerializer(serializers.Serializer):
    idshipper = serializers.IntegerField(min_value=1)

class HoanTatGiaoHangSerializer(serializers.Serializer):
    anhxacnhan = serializers.ImageField(
        required=False,
        allow_null=True,
    )
    ghichu = serializers.CharField(
        max_length=500,
        required=False,
        allow_blank=True,
    )

    def validate_ghichu(self, value):
        return value.strip()

class ShipperSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "email"]

class DonHangGiaoHangSerializer(serializers.ModelSerializer):
    chitiet = ChiTietDonHangSerializer(many=True, read_only=True)
    thanhtoan = ThanhToanSerializer(many=True, read_only=True)

    class Meta:
        model = DonHang
        fields = [
            "id",
            "hoten",
            "sdt",
            "diachigiaohang",
            "ngaydat",
            "tongtien",
            "trangthai",
            "chitiet",
            "thanhtoan",
        ]

class GiaoHangSerializer(serializers.ModelSerializer):
    iddonhang = DonHangGiaoHangSerializer(read_only=True)
    idshipper = ShipperSerializer(read_only=True)

    class Meta:
        model = GiaoHang
        fields = [
            "id",
            "iddonhang",
            "idshipper",
            "thoigianphancong",
            "thoigiangiaothanhcong",
            "anhxacnhan",
            "ghichu",
        ]


class LichSuGiaoThatBaiSerializer(serializers.ModelSerializer):
    iddonhang = DonHangGiaoHangSerializer(read_only=True)
    idshipper = ShipperSerializer(read_only=True)

    class Meta:
        model = LichSuGiaoThatBai
        fields = [
            "id",
            "iddonhang",
            "idshipper",
            "lydo",
            "ghichu",
            "anhbangchung",
            "thoigian",
        ]

class BaoCaoGiaoThatBaiSerializer(serializers.Serializer):
    lydo = serializers.ChoiceField(
        choices=[
            "Không liên lạc được",
            "Khách hẹn giao lại",
            "Khách từ chối nhận",
            "Không tìm thấy địa chỉ",
            "Lý do khác",
        ]
    )
    ghichu = serializers.CharField(
        max_length=500,
        required=False,
        allow_blank=True,
    )
    anhbangchung = serializers.ImageField(
        required=False,
        allow_null=True,
    )

    def validate_ghichu(self, value):
        return value.strip()
