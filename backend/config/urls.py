"""Root URL configuration for Fortuner Motors."""
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("api/", include("showroom.urls")),
]
