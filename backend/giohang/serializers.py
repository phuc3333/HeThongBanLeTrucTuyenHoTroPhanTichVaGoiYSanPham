from rest_framework import serializers
from .models import GioHang, ChiTietGioHang

class ChiTietGioHangSerializer(serializers.ModelSerializer):
    tensanpham = serializers.CharField(source="idsanpham.tensanpham", read_only=True)
    gia = serializers.DecimalField(source="idsanpham.gia", max_digits=12, decimal_places=2, read_only=True)
    hinh = serializers.ImageField( source="idsanpham.hinh", read_only=True)
    thanh_tien = serializers.SerializerMethodField()
    class Meta:
        model = ChiTietGioHang
        fields = [
            "id",
            "idsanpham",
            "tensanpham",
            "gia",
            "hinh",
            "soluong",
            "thanh_tien"
        ]
    def get_thanh_tien(self, obj):
        if obj.idsanpham and obj.idsanpham.gia:
            return obj.soluong * obj.idsanpham.gia
        return 0

class GioHangSerializer(serializers.ModelSerializer):
    chitiet = ChiTietGioHangSerializer(source="chitietgiohang_set", many=True, read_only=True,)
    tong_tien = serializers.DecimalField(
        max_digits=14,
        decimal_places=2,
        read_only=True,
    )
    class Meta:
        model = GioHang
        fields = [
            "id",
            "idkhachhang",
            "ngaycapnhat",
            "chitiet",
            "tong_tien"
        ]
class ThemVaoGioSerializer(serializers.Serializer):
    idsanpham = serializers.IntegerField(min_value=1)
    soluong = serializers.IntegerField(min_value=1, default=1)


class CapNhatSoLuongGioSerializer(serializers.Serializer):
    soluong = serializers.IntegerField(min_value=1)
