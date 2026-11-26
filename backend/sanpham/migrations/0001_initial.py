
from django.db import migrations, models

class Migration(migrations.Migration):

    initial = True

    dependencies = [
    ]

    operations = [
        migrations.CreateModel(
            name='DanhMuc',
            fields=[
                ('id', models.AutoField(primary_key=True, serialize=False)),
                ('tendanhmuc', models.CharField(max_length=100, unique=True)),
            ],
            options={
                'db_table': 'danhmuc',
                'managed': False,
            },
        ),
        migrations.CreateModel(
            name='SanPham',
            fields=[
                ('id', models.AutoField(primary_key=True, serialize=False)),
                ('tensanpham', models.CharField(max_length=255)),
                ('gia', models.DecimalField(decimal_places=2, max_digits=12)),
                ('hinh', models.ImageField(blank=True, max_length=255, null=True, upload_to='sanpham/')),
                ('mota', models.TextField(blank=True, null=True)),
                ('soluong', models.IntegerField()),
                ('trangthai', models.IntegerField(default=1)),
            ],
            options={
                'db_table': 'sanpham',
                'managed': False,
            },
        ),
    ]
