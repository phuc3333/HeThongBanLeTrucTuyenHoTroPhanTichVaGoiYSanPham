
from django.db import migrations

class Migration(migrations.Migration):

    dependencies = [
        ('sanpham', '0005_alter_hinhanhsanpham_options_alter_sanpham_options'),
    ]

    operations = [
        migrations.AlterModelTable(
            name='hinhanhsanpham',
            table='hinhanhsanpham',
        ),
    ]
