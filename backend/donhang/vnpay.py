import urllib.parse
import hmac
import hashlib
import uuid
from datetime import datetime, timedelta
from django.conf import settings
from django.utils import timezone

def get_client_ip(request):
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        return x_forwarded_for.split(',')[0]
    return request.META.get('REMOTE_ADDR')

def create_vnpay_url(request, order_id, amount, order_desc):
    vnp_amount = int(amount) * 100
    vnp_TxnRef = f"{order_id}_{datetime.now().strftime('%H%M%S')}_{uuid.uuid4().hex[:8]}"

    vnp_Params = {
        "vnp_Version": "2.1.0",
        "vnp_Command": "pay",
        "vnp_TmnCode": settings.VNPAY_TMN_CODE,
        "vnp_Amount": str(vnp_amount),
        "vnp_CurrCode": "VND",
        "vnp_TxnRef": vnp_TxnRef,
        "vnp_OrderInfo": order_desc,
        "vnp_OrderType": "other",
        "vnp_Locale": "vn",
        "vnp_ReturnUrl": settings.VNPAY_RETURN_URL,
        "vnp_IpAddr": get_client_ip(request),
        "vnp_CreateDate": datetime.now().strftime('%Y%m%d%H%M%S')
    }
    # USE_TZ=False in this project, so timezone.now() is already a local,
    # naive datetime. timezone.localtime() would raise ValueError here.
    het_han = timezone.now() + timedelta(minutes=15)
    vnp_Params["vnp_ExpireDate"] = het_han.strftime("%Y%m%d%H%M%S")

    sorted_vnp_Params = sorted(vnp_Params.items())
    query_string = urllib.parse.urlencode(sorted_vnp_Params)

    hash_data = query_string.encode('utf-8')
    signature = hmac.new(settings.VNPAY_HASH_SECRET.encode('utf-8'), hash_data, hashlib.sha512).hexdigest()

    payment_params = dict(sorted_vnp_Params)
    payment_params['vnp_SecureHash'] = signature
    payment_url = f"{settings.VNPAY_PAYMENT_URL}?{urllib.parse.urlencode(payment_params)}"

    return payment_url, vnp_TxnRef

def check_vnpay_signature(request_GET):
    inputData = request_GET.dict()
    vnp_SecureHash = inputData.pop('vnp_SecureHash', '')
    inputData.pop('vnp_SecureHashType', None)

    sorted_inputData = sorted(inputData.items())
    query_string = urllib.parse.urlencode(sorted_inputData)
    hash_data = query_string.encode('utf-8')
    my_signature = hmac.new(settings.VNPAY_HASH_SECRET.encode('utf-8'), hash_data, hashlib.sha512).hexdigest()

    return my_signature == vnp_SecureHash
