from django.db import models

class DonHang(models.Model):
    class TrangThaiDonHang(models.IntegerChoices):
        CHO_XAC_NHAN = 1, 'Chờ xác nhận'
        DA_XAC_NHAN = 2, 'Đã xác nhận'
        DA_HUY = 3, 'Đã hủy đơn'
        CHO_THANH_TOAN = 4, "Chờ thanh toán"
        DANG_GIAO = 5, "Đang giao"
        DA_GIAO = 6, "Đã giao"
        GIAO_THAT_BAI = 7, "Giao thất bại"
    id = models.AutoField(primary_key=True)

    idkhachhang = models.ForeignKey(
        "nguoidung.KhachHang",
        on_delete=models.PROTECT,
        db_column="idkhachhang",
    )
    hoten = models.CharField(max_length=100)
    sdt = models.CharField(max_length=20)
    ngaydat = models.DateTimeField()
    diachigiaohang = models.CharField(max_length=255)
    tongtien = models.DecimalField(max_digits=12, decimal_places=2)
    trangthai = models.IntegerField(choices=TrangThaiDonHang.choices, default=TrangThaiDonHang.CHO_XAC_NHAN)

    class Meta:
        db_table = "donhang"
        managed = False

class ChiTietDonHang(models.Model):
    id = models.AutoField(primary_key=True)

    iddonhang = models.ForeignKey(
        DonHang,
        on_delete=models.CASCADE,
        db_column="iddonhang",
        related_name="chitiet",
    )

    idsanpham = models.ForeignKey(
        "sanpham.SanPham",
        on_delete=models.SET_NULL,
        db_column="idsanpham",
        null=True,
        blank=True,
    )

    tensanpham = models.CharField(max_length=255)
    dongia = models.DecimalField(max_digits=12, decimal_places=2)
    soluong = models.IntegerField()
    thanhtien = models.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        db_table = "chitietdonhang"
        managed = False

class ThanhToan(models.Model):
    class PhuongThuc(models.IntegerChoices):
        COD = 1, "COD"
        VNPAY = 2, "VNPay"

    class TrangThaiThanhToan(models.IntegerChoices):
        CHO_THANH_TOAN = 1, "Chờ thanh toán"
        DA_THANH_TOAN = 2, "Đã thanh toán"
        THAT_BAI = 3, "Thanh toán thất bại"

    id = models.AutoField(primary_key=True)

    iddonhang = models.ForeignKey(
        DonHang,
        on_delete=models.CASCADE,
        db_column="iddonhang",
        related_name="thanhtoan",
    )

    phuongthuc = models.IntegerField(choices=PhuongThuc.choices)
    mayeucau = models.CharField(max_length=100, null=True, blank=True)
    sotien = models.DecimalField(max_digits=12, decimal_places=2)
    trangthai = models.IntegerField(choices=TrangThaiThanhToan.choices)
    magiaodich = models.CharField(
        max_length=255,
        null=True,
        blank=True,
    )
    thoigiantao = models.DateTimeField()
    thoigianthanhtoan = models.DateTimeField(
        null=True,
        blank=True,
    )

    class Meta:
        db_table = "thanhtoan"
        managed = False
