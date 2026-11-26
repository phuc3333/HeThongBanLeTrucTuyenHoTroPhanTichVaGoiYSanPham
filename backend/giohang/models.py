from django.db import models

class GioHang(models.Model):
    id = models.AutoField(primary_key=True)

    idkhachhang = models.OneToOneField(
        "nguoidung.KhachHang",
        on_delete=models.CASCADE,
        db_column="idkhachhang",
    )

    ngaycapnhat = models.DateTimeField()

    class Meta:
        db_table = "giohang"
        managed = False

    def __str__(self):
        return f"Giỏ hàng {self.id}"

class ChiTietGioHang(models.Model):
    id = models.AutoField(primary_key=True)

    idgiohang = models.ForeignKey(
        GioHang,
        on_delete=models.CASCADE,
        db_column="idgiohang",
    )

    idsanpham = models.ForeignKey(
        "sanpham.SanPham",
        on_delete=models.CASCADE,
        db_column="idsanpham",
    )

    soluong = models.IntegerField()

    class Meta:
        db_table = "chitietgiohang"
        managed = False
