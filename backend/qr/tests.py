import base64
import json

from django.test import SimpleTestCase


class GenerateQrApiTests(SimpleTestCase):
    def test_health_endpoint(self):
        response = self.client.get("/api/health/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})

    def test_generate_qr_with_full_url(self):
        response = self.client.post(
            "/api/generate-qr/",
            data=json.dumps({"url": "https://example.com/hello"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["url"], "https://example.com/hello")
        self.assertTrue(body["qr_code"].startswith("data:image/png;base64,"))

        png_bytes = base64.b64decode(body["qr_code"].split(",", 1)[1])
        self.assertTrue(png_bytes.startswith(b"\x89PNG\r\n\x1a\n"))

    def test_generate_qr_normalizes_missing_scheme(self):
        response = self.client.post(
            "/api/generate-qr/",
            data=json.dumps({"url": "example.com"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["url"], "https://example.com")

    def test_generate_qr_rejects_empty_url(self):
        response = self.client.post(
            "/api/generate-qr/",
            data=json.dumps({"url": "   "}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("error", response.json())

    def test_generate_qr_rejects_invalid_scheme(self):
        response = self.client.post(
            "/api/generate-qr/",
            data=json.dumps({"url": "javascript:alert(1)"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("error", response.json())
