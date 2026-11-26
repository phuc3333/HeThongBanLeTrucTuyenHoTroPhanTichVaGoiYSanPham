from django.db import models


class NhomKhachHang(models.Model):
    id = models.AutoField(primary_key=True)
    tennhom = models.CharField(max_length=100)
    sodon_trungbinh = models.DecimalField(max_digits=14, decimal_places=2)
    soluong_trungbinh = models.DecimalField(max_digits=14, decimal_places=2)
    chitieutb = models.DecimalField(max_digits=14, decimal_places=2)
    thoigian = models.DateTimeField(db_default=models.functions.Now())

    class Meta:
        db_table = "nhomkhachhang"
        managed = False

    def __str__(self):
        return self.tennhom


class PhanNhomKhachHang(models.Model):
    id = models.AutoField(primary_key=True)
    idkhachhang = models.OneToOneField(
        "nguoidung.KhachHang",
        on_delete=models.CASCADE,
        db_column="idkhachhang",
        related_name="ket_qua_phan_nhom",
    )
    idnhom = models.ForeignKey(
        NhomKhachHang,
        on_delete=models.CASCADE,
        db_column="idnhom",
        related_name="cac_khach_hang",
    )
    sodon = models.IntegerField()
    tongsoluong = models.IntegerField()
    tongchitieu = models.DecimalField(max_digits=14, decimal_places=2)
    thoigian = models.DateTimeField(db_default=models.functions.Now())

    class Meta:
        db_table = "phannhomkhachhang"
        managed = False

    def __str__(self):
        return f"Khách {self.idkhachhang_id} - {self.idnhom.tennhom}"
