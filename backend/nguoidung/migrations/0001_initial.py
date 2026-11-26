
import django.db.models.functions.datetime
from django.db import migrations, models

class Migration(migrations.Migration):

    initial = True

    dependencies = [
    ]

    operations = [
        migrations.CreateModel(
            name='User',
            fields=[
                ('id', models.AutoField(primary_key=True, serialize=False)),
                ('email', models.EmailField(max_length=255, unique=True)),
                ('password', models.CharField(db_column='matkhau', max_length=255)),
                ('vaitro', models.IntegerField(default=1)),
                ('xacthuc', models.BooleanField(default=False)),
                ('ngaytao', models.DateTimeField(db_default=django.db.models.functions.datetime.Now())),
            ],
            options={
                'db_table': 'nguoidung',
                'managed': False,
            },
        ),
        migrations.CreateModel(
            name='KhachHang',
            fields=[
                ('id', models.AutoField(primary_key=True, serialize=False)),
                ('hoten', models.CharField(max_length=100)),
                ('sdt', models.CharField(blank=True, max_length=20, null=True)),
                ('diachi', models.CharField(blank=True, max_length=255, null=True)),
            ],
            options={
                'db_table': 'khachhang',
                'managed': False,
            },
        ),
    ]
