from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager

class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Email không được để trống")

        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("vaitro", 2)
        extra_fields.setdefault('xacthuc', True)
        return self.create_user(email, password, **extra_fields)

class User(AbstractBaseUser):
    last_login = None

    id = models.AutoField(primary_key=True)
    email = models.EmailField(max_length=255, unique=True)
    password = models.CharField(max_length=255, db_column="matkhau")
    class VaiTro(models.IntegerChoices):
        KHACH_HANG = 1, "Khách hàng"
        QUAN_TRI = 2, "Quản trị"
        SHIPPER = 3, "Shipper"
    vaitro = models.IntegerField(choices= VaiTro.choices, default= VaiTro.KHACH_HANG)
    xacthuc = models.BooleanField(default=False)
    ngaytao = models.DateTimeField(db_default=models.functions.Now())

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    @property
    def is_staff(self):
        return self.vaitro == 2

    @property
    def is_active(self):
        return True

    class Meta:
        db_table = "nguoidung"
        managed = False

    def __str__(self):
        return self.email

class KhachHang(models.Model):
    id = models.AutoField(primary_key=True)

    idnguoidung = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        db_column="idnguoidung",
        related_name="khachhang",
    )

    hoten = models.CharField(max_length=100)
    sdt = models.CharField(max_length=20, null=True, blank=True)
    diachi = models.CharField(max_length=255, null=True, blank=True)

    class Meta:
        db_table = "khachhang"
        managed = False

    def __str__(self):
        return self.hoten
