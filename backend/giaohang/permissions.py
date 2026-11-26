from rest_framework.permissions import BasePermission


class Shipper(BasePermission):
    message = "Tài khoản không có quyền shipper."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and getattr(request.user, "vaitro", None) == 3
        )