import base64
import io
import json

import qrcode
from django.core.exceptions import ValidationError
from django.core.validators import URLValidator
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_POST

url_validator = URLValidator(schemes=["http", "https"])


@require_GET
def health(request):
    return JsonResponse({"status": "ok"})


@csrf_exempt
@require_POST
def generate_qr(request):
    try:
        payload = json.loads(request.body.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError):
        return JsonResponse({"error": "Invalid JSON payload."}, status=400)

    if not isinstance(payload, dict):
        return JsonResponse({"error": "Invalid request body."}, status=400)

    raw_url = str(payload.get("url", "")).strip()
    if not raw_url:
        return JsonResponse({"error": "Please provide a link."}, status=400)

    normalized_url = raw_url if "://" in raw_url else f"https://{raw_url}"

    try:
        url_validator(normalized_url)
    except ValidationError:
        return JsonResponse(
            {"error": "Please enter a valid http:// or https:// link."},
            status=400,
        )

    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=12,
        border=3,
    )
    qr.add_data(normalized_url)
    qr.make(fit=True)

    image = qr.make_image(fill_color="#0f172a", back_color="#ffffff")
    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    encoded = base64.b64encode(buffer.getvalue()).decode("ascii")

    return JsonResponse(
        {
            "url": normalized_url,
            "qr_code": f"data:image/png;base64,{encoded}",
        }
    )
