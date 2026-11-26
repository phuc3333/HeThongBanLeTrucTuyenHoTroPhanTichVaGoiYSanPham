from django.db import models
from django.utils import timezone

class GiaoHang(models.Model):
    id = models.AutoField(primary_key=True)

    iddonhang = models.OneToOneField(
        "donhang.DonHang",
        on_delete=models.PROTECT,
        db_column="iddonhang",
        related_name="thong_tin_giao_hang",
    )

    idshipper = models.ForeignKey(
        "nguoidung.User",
        on_delete=models.PROTECT,
        db_column="idshipper",
        related_name="don_hang_duoc_giao",
    )

    thoigianphancong = models.DateTimeField(default=timezone.now)
    thoigiangiaothanhcong = models.DateTimeField(null=True, blank=True)
    anhxacnhan = models.ImageField(
        upload_to="bien_nhan_giao_hang/%Y/%m/",
        null=True,
        blank=True,
    )
    ghichu = models.CharField(max_length=500, null=True, blank=True)

    class Meta:
        db_table = "giaohang"
        managed = False

class LichSuGiaoThatBai(models.Model):
    id = models.AutoField(primary_key=True)

    iddonhang = models.ForeignKey(
        "donhang.DonHang",
        on_delete=models.PROTECT,
        db_column="iddonhang",
        related_name="lich_su_giao_that_bai",
    )

    idshipper = models.ForeignKey(
        "nguoidung.User",
        on_delete=models.PROTECT,
        db_column="idshipper",
        related_name="lich_su_giao_that_bai",
    )

    lydo = models.CharField(max_length=100)
    ghichu = models.CharField(max_length=500, null=True, blank=True)
    anhbangchung = models.ImageField(
        upload_to="bien_chung_giao_that_bai/%Y/%m/",
        max_length=255,
        null=True,
        blank=True,
    )
    thoigian = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "lichsugiaothatbai"
        managed = False
        ordering = ["-thoigian"]