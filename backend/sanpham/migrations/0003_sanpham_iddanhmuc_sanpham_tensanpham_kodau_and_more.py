
import django.db.models.deletion
from django.db import migrations, models

class Migration(migrations.Migration):

    dependencies = [
        ('sanpham', '0002_alter_sanpham_options'),
    ]

    operations = [
        migrations.CreateModel(
            name='HinhAnhSanPham',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('hinh', models.ImageField(upload_to='sanpham/album/')),
                ('idsanpham', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='danh_sach_anh_phu', to='sanpham.sanpham')),
            ],
        ),
    ]
