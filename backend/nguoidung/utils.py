from django.core.mail import send_mail
from django.utils.http import urlsafe_base64_encode
from django.utils.encoding import force_bytes
from django.contrib.auth.tokens import default_token_generator
from django.conf import settings

def gui_email_xac_thuc(user):
    ma_hoa_id = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)

    link_xac_thuc = f"http://localhost:5173/xacthuc/{ma_hoa_id}/{token}"

    send_mail(
        "Xác nhận kích hoạt tài khoản",
        f"Vui lòng bấm vào liên kết sau để kích hoạt tài khoản: {link_xac_thuc}",
        "your-email@gmail.com",
        [user.email],
        fail_silently=False,
    )

def gui_email_dat_lai_mat_khau(user):
    ma_hoa_id = urlsafe_base64_encode(force_bytes(user.pk))
    ma_xac_thuc = default_token_generator.make_token(user)
    link_dat_lai = (
        f"http://localhost:5173/dat-lai-mat-khau/"
        f"{ma_hoa_id}/{ma_xac_thuc}"
    )

    send_mail(
        "Đặt lại mật khẩu Mini Mart",
        (
            "Bạn vừa yêu cầu đặt lại mật khẩu. "
            f"Mở liên kết sau để tạo mật khẩu mới: {link_dat_lai}\n\n"
            "Nếu bạn không yêu cầu thao tác này, hãy bỏ qua email."
        ),
        settings.EMAIL_HOST_USER or settings.DEFAULT_FROM_EMAIL,
        [user.email],
        fail_silently=False,
    )