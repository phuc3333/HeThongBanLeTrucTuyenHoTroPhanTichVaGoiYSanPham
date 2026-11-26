
import django.db.models.deletion
from django.db import migrations, models

class Migration(migrations.Migration):

    dependencies = [
        ('sanpham', '0003_sanpham_iddanhmuc_sanpham_tensanpham_kodau_and_more'),
    ]

    operations = [
        migrations.AlterField(
            model_name='hinhanhsanpham',
            name='hinh',
            field=models.ImageField(max_length=255, upload_to='sanpham/album/'),
        ),
        migrations.AlterField(
            model_name='hinhanhsanpham',
            name='idsanpham',
            field=models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='danh_sach_anh', to='sanpham.sanpham'),
        ),
    ]
