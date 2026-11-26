
from django.db import migrations

class Migration(migrations.Migration):

    dependencies = [
        ('sanpham', '0004_sanpham_iddanhmuc_sanpham_tensanpham_kodau_and_more'),
    ]

    operations = [
        migrations.AlterModelOptions(
            name='hinhanhsanpham',
            options={'managed': False},
        ),
        migrations.AlterModelOptions(
            name='sanpham',
            options={'managed': False},
        ),
    ]
