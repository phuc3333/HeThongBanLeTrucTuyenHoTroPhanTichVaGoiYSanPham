from datetime import timedelta
from django.core.exceptions import ObjectDoesNotExist
from rest_framework import serializers
from .models import DonHang, ChiTietDonHang, ThanhToan

class ChiTietDonHangSerializer(serializers.ModelSerializer):
    hinh = serializers.ImageField(source = "idsanpham.hinh", read_only=True)
    class Meta:
        model = ChiTietDonHang
        fields = [
            "id",
            "idsanpham",
            "tensanpham",
            "dongia",
            "soluong",
            "thanhtien",
            "hinh"
        ]
        read_only_fields = fields

class ThanhToanSerializer(serializers.ModelSerializer):
    class Meta:
        model = ThanhToan
        fields = [
            "id",
            "phuongthuc",
            "mayeucau",
            "sotien",
            "trangthai",
            "magiaodich",
            "thoigiantao",
            "thoigianthanhtoan",
        ]

class DonHangSerializer(serializers.ModelSerializer):
    chitiet = ChiTietDonHangSerializer(many=True, read_only=True)
    thanhtoan = ThanhToanSerializer(many=True, read_only=True)
    thoihanthanhtoan = serializers.SerializerMethodField()
    giaohang = serializers.SerializerMethodField()

    def get_thoihanthanhtoan(self, obj):
        if obj.trangthai != DonHang.TrangThaiDonHang.CHO_THANH_TOAN:
            return None
        return obj.ngaydat + timedelta(hours=24)

    def get_giaohang(self, obj):
        try:
            thong_tin_giao_hang = obj.thong_tin_giao_hang
        except ObjectDoesNotExist:
            return None

        anh_xac_nhan = None
        if thong_tin_giao_hang.anhxacnhan:
            anh_xac_nhan = thong_tin_giao_hang.anhxacnhan.url
            request = self.context.get("request")
            if request:
                anh_xac_nhan = request.build_absolute_uri(anh_xac_nhan)

        du_lieu_giao_hang = {
            "thoigianphancong": thong_tin_giao_hang.thoigianphancong,
            "thoigiangiaothanhcong": thong_tin_giao_hang.thoigiangiaothanhcong,
            "anhxacnhan": anh_xac_nhan,
            "ghichu": thong_tin_giao_hang.ghichu,
        }
        request = self.context.get("request")
        if request and getattr(request.user, "is_staff", False):
            du_lieu_giao_hang["idshipper"] = thong_tin_giao_hang.idshipper_id
            du_lieu_giao_hang["email_shipper"] = thong_tin_giao_hang.idshipper.email
            lich_su_that_bai = []
            for lan in obj.lich_su_giao_that_bai.select_related("idshipper").all():
                anh_bang_chung = None
                if lan.anhbangchung:
                    anh_bang_chung = lan.anhbangchung.url
                    anh_bang_chung = request.build_absolute_uri(anh_bang_chung)
                lich_su_that_bai.append({
                    "id": lan.id,
                    "email_shipper": lan.idshipper.email,
                    "lydo": lan.lydo,
                    "ghichu": lan.ghichu,
                    "anhbangchung": anh_bang_chung,
                    "thoigian": lan.thoigian,
                })
            du_lieu_giao_hang["lich_su_that_bai"] = lich_su_that_bai

        return du_lieu_giao_hang

    class Meta:
        model = DonHang
        fields = [
            "id",
            "idkhachhang",
            "hoten",
            "sdt",
            "diachigiaohang",
            "ngaydat",
            "tongtien",
            "trangthai",
            "thoihanthanhtoan",
            "giaohang",
            "chitiet",
            "thanhtoan",
        ]

class DatHangSerializer(serializers.Serializer):
    hoTen = serializers.CharField(max_length=100)
    sdt = serializers.CharField(max_length=20)
    diaChi = serializers.CharField(max_length=255)
    phuongthuc = serializers.IntegerField(default=1)
    
    def validate(self, du_lieu):
        du_lieu["hoTen"] = du_lieu["hoTen"].strip()
        du_lieu["sdt"] = du_lieu["sdt"].strip()
        du_lieu["diaChi"] = du_lieu["diaChi"].strip()

        if not du_lieu["hoTen"]:
            raise serializers.ValidationError({
                "hoTen": "Họ tên không được để trống."
            })

        if not du_lieu["sdt"]:
            raise serializers.ValidationError({
                "sdt": "Số điện thoại không được để trống."
            })

        if not du_lieu["diaChi"]:
            raise serializers.ValidationError({
                "diaChi": "Địa chỉ giao hàng không được để trống."
            })

        if du_lieu["phuongthuc"] not in (1, 2):
            raise serializers.ValidationError({
                "phuongthuc": "Phương thức thanh toán không hợp lệ."
            })
        return du_lieu
    
class CapNhatTrangThaiDonHangSerializer(serializers.Serializer):
    trangthai = serializers.IntegerField()

    def validate_trangthai(self, value):
        if value not in (2, 3):
            raise serializers.ValidationError(
                "Trạng thái yêu cầu không hợp lệ."
            )
        return value
