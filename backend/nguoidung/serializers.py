from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers


class DangKySerializer(serializers.Serializer):
    email = serializers.EmailField()
    matkhau = serializers.CharField(write_only=True)
    xacnhanmatkhau = serializers.CharField(write_only=True)
    hoten = serializers.CharField(max_length=100)
    sdt = serializers.CharField(max_length=20, required=False, allow_blank=True)
    diachi = serializers.CharField(max_length=255, required=False, allow_blank=True)

    def validate_email(self, value):
        return value.strip()

    def validate(self, attrs):
        if attrs["matkhau"] != attrs["xacnhanmatkhau"]:
            raise serializers.ValidationError({
                "xacnhanmatkhau": "Mật khẩu xác nhận không khớp"
            })
        return attrs

    def validate_hoten(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Họ tên không được để trống.")
        return value

    def validate_sdt(self, value):
        return value.strip()

    def validate_diachi(self, value):
        return value.strip()

class CapNhatThongTinCaNhanSerializer(serializers.Serializer):
    hoTen = serializers.CharField(max_length=100)
    sdt = serializers.CharField(max_length=20, required=False, allow_blank=True)
    diaChi = serializers.CharField(max_length=255, required=False, allow_blank=True)

    def validate_hoTen(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Họ tên không được để trống")
        return value

    def validate_sdt(self, value):
        return value.strip()

    def validate_diaChi(self, value):
        return value.strip()

class DoiMatKhauSerializer(serializers.Serializer):
    matKhauHienTai = serializers.CharField(write_only = True, trim_whitespace = False)
    matKhauMoi = serializers.CharField(write_only = True, trim_whitespace = False)
    xacNhanMatKhauMoi = serializers.CharField(write_only = True, trim_whitespace = False)

    def validate(self, attrs):
        if attrs["matKhauMoi"] != attrs["xacNhanMatKhauMoi"]:
            raise serializers.ValidationError({
                "xacNhanMatKhauMoi": "Mật khẩu xác nhận không khớp"
            })
        try:
            validate_password(attrs["matKhauMoi"], user=self.context.get("user"))
        except DjangoValidationError as error:
            raise serializers.ValidationError({"matKhauMoi": list(error.messages)})
        return attrs

class QuenMatKhauSerializer(serializers.Serializer):
    email = serializers.EmailField()
    def validate_email(self, value):
        return value.strip()

class DatLaiMatKhauSerializer(serializers.Serializer):
    maHoaId = serializers.CharField()
    maXacThuc = serializers.CharField()
    matKhauMoi = serializers.CharField(write_only=True, trim_whitespace=False)
    xacNhanMatKhauMoi = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        if attrs["matKhauMoi"] != attrs["xacNhanMatKhauMoi"]:
            raise serializers.ValidationError({
                "xacNhanMatKhauMoi": "Mật khẩu xác nhận không khớp"
            })
        return attrs