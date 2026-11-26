from django.db import models

class DanhMuc(models.Model):
    id = models.AutoField(primary_key=True)
    tendanhmuc = models.CharField(max_length=100, unique=True)

    class Meta:
        db_table = "danhmuc"
        managed = False

class SanPham(models.Model):
    id = models.AutoField(primary_key=True)
    iddanhmuc = models.ForeignKey(DanhMuc,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        db_column="iddanhmuc",
    )
    tensanpham = models.CharField(max_length=255)
    gia = models.DecimalField(max_digits=12, decimal_places=2)
    hinh = models.ImageField(
        upload_to="sanpham/",
        max_length=255,
        null=True,
        blank=True,
    )
    mota = models.TextField(null=True, blank=True)
    soluong = models.IntegerField()
    trangthai = models.IntegerField(default=1)
    tensanpham_kodau = models.CharField(max_length=255, blank=True, null=True, db_index=True)

    class Meta:
        db_table = "sanpham"
        managed = False

class HinhAnhSanPham(models.Model):
    idsanpham = models.ForeignKey(
        SanPham,
        on_delete=models.CASCADE,
        related_name='danh_sach_anh',
        db_column='idsanpham',
    )
    hinh = models.ImageField(upload_to='sanpham/album/', max_length=255)
    class Meta:
        db_table = "hinhanhsanpham"
        managed = False
