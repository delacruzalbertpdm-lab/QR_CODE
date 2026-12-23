from django.urls import path
from . import views

urlpatterns = [
    path("health/", views.health, name="health"),
    path("generate-qr/", views.generate_qr, name="generate_qr"),
]
