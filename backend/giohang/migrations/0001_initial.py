
from django.db import migrations, models

class Migration(migrations.Migration):

    initial = True

    dependencies = [
    ]

    operations = [
        migrations.CreateModel(
            name='ChiTietGioHang',
            fields=[
                ('id', models.AutoField(primary_key=True, serialize=False)),
                ('soluong', models.IntegerField()),
            ],
            options={
                'db_table': 'chitietgiohang',
                'managed': False,
            },
        ),
        migrations.CreateModel(
            name='GioHang',
            fields=[
                ('id', models.AutoField(primary_key=True, serialize=False)),
                ('ngaycapnhat', models.DateTimeField()),
            ],
            options={
                'db_table': 'giohang',
                'managed': False,
            },
        ),
    ]
