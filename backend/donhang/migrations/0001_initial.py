
from django.db import migrations, models

class Migration(migrations.Migration):

    initial = True

    dependencies = [
    ]

    operations = [
        migrations.CreateModel(
            name='ChiTietDonHang',
            fields=[
                ('id', models.AutoField(primary_key=True, serialize=False)),
                ('tensanpham', models.CharField(max_length=255)),
                ('dongia', models.DecimalField(decimal_places=2, max_digits=12)),
                ('soluong', models.IntegerField()),
                ('thanhtien', models.DecimalField(decimal_places=2, max_digits=12)),
            ],
            options={
                'db_table': 'chitietdonhang',
                'managed': False,
            },
        ),
        migrations.CreateModel(
            name='DonHang',
            fields=[
                ('id', models.AutoField(primary_key=True, serialize=False)),
                ('hoten', models.CharField(max_length=100)),
                ('sdt', models.CharField(max_length=20)),
                ('ngaydat', models.DateTimeField()),
                ('diachigiaohang', models.CharField(max_length=255)),
                ('tongtien', models.DecimalField(decimal_places=2, max_digits=12)),
                ('trangthai', models.IntegerField()),
            ],
            options={
                'db_table': 'donhang',
                'managed': False,
            },
        ),
        migrations.CreateModel(
            name='ThanhToan',
            fields=[
                ('id', models.AutoField(primary_key=True, serialize=False)),
                ('phuongthuc', models.CharField(max_length=50)),
                ('sotien', models.DecimalField(decimal_places=2, max_digits=12)),
                ('trangthai', models.IntegerField()),
                ('magiaodich', models.CharField(blank=True, max_length=255, null=True)),
                ('thoigiantao', models.DateTimeField()),
                ('thoigianthanhtoan', models.DateTimeField(blank=True, null=True)),
            ],
            options={
                'db_table': 'thanhtoan',
                'managed': False,
            },
        ),
    ]
