from rest_framework import serializers
from .models import DanhMuc, SanPham, HinhAnhSanPham

class DanhMucKhachHangSerializer(serializers.ModelSerializer):
    class Meta:
        model = DanhMuc
        fields = ["id", "tendanhmuc"]

class DanhMucAdminSerializer(serializers.ModelSerializer):
    soluongsanpham = serializers.IntegerField(read_only=True)
    class Meta:
        model = DanhMuc
        fields = ["id", "tendanhmuc", "soluongsanpham"]

    def validate_tendanhmuc(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError(
                "Tên danh mục không được để trống."
            )
        return value

class HinhAnhSanPhamSerializer(serializers.ModelSerializer):
    # Dùng *_id để DRF nhận số nguyên thay vì đối tượng SanPham khi serialize.
    idsanpham = serializers.IntegerField(
        source="idsanpham_id", min_value=1, required=True
    )

    class Meta:
        model = HinhAnhSanPham
        fields = ['id', 'idsanpham', 'hinh']

class SanPhamKhachHangSerializer(serializers.ModelSerializer):
    tendanhmuc = serializers.CharField(source="iddanhmuc.tendanhmuc", read_only=True,)
    danh_sach_anh = serializers.SerializerMethodField()
    class Meta:
        model = SanPham
        fields = [
            "id",
            "iddanhmuc",
            "tendanhmuc",
            "tensanpham",
            "gia",
            "hinh",
            "mota",
            "soluong",
            "trangthai",
            "danh_sach_anh"
        ]
    def get_danh_sach_anh(self, obj):
        request = self.context.get('request')
        danh_sach = []

        if obj.hinh:
            url_chinh = request.build_absolute_uri(obj.hinh.url) if request else obj.hinh.url
            danh_sach.append(url_chinh)

        for item in obj.danh_sach_anh.all():
            if item.hinh:
                url_phu = request.build_absolute_uri(item.hinh.url) if request else item.hinh.url
                danh_sach.append(url_phu)

        return danh_sach

class SanPhamAdminSerializer(serializers.ModelSerializer):
    iddanhmuc = serializers.IntegerField(source="iddanhmuc_id",min_value=1,required=False,allow_null=True,)
    tendanhmuc = serializers.CharField(source="iddanhmuc.tendanhmuc", read_only=True,)
    tensanpham_kodau = serializers.CharField(read_only=True)
    hinh = serializers.ImageField(required=False, allow_null=True,)
    danh_sach_anh = HinhAnhSanPhamSerializer(many=True, read_only=True)
    trangthai = serializers.IntegerField(required = False, default = 1)
    class Meta:
        model = SanPham
        fields = '__all__'

    def validate_tensanpham(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError(
                "Tên sản phẩm không được để trống."
            )
        return value

    def validate_gia(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Giá sản phẩm phải lớn hơn 0."
            )
        return value

    def validate_soluong(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Số lượng sản phẩm không được âm."
            )
        return value
