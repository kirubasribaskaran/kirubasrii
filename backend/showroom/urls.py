"""URL routing for showroom app."""
from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .views import (
    AdminBookingViewSet,
    AdminBranchViewSet,
    AdminEnquiryViewSet,
    AdminOfferViewSet,
    AdminOverviewView,
    AdminPreOwnedViewSet,
    AdminVariantViewSet,
    AdminVehicleViewSet,
    BranchListView,
    CurrentUserView,
    EMICalculateView,
    HealthCheckView,
    OfferListView,
    PreOwnedListView,
    PublicBookingCreateView,
    PublicEnquiryCreateView,
    VehicleCompareView,
    VehicleDetailView,
    VehicleListView,
    UserRegistrationView,
    login_page,
    logout_page,
    register_page,
)

admin_router = DefaultRouter()
admin_router.register(r"vehicles", AdminVehicleViewSet, basename="admin-vehicles")
admin_router.register(r"variants", AdminVariantViewSet, basename="admin-variants")
admin_router.register(r"branches", AdminBranchViewSet, basename="admin-branches")
admin_router.register(r"pre-owned", AdminPreOwnedViewSet, basename="admin-pre-owned")
admin_router.register(r"offers", AdminOfferViewSet, basename="admin-offers")
admin_router.register(r"bookings", AdminBookingViewSet, basename="admin-bookings")
admin_router.register(r"enquiries", AdminEnquiryViewSet, basename="admin-enquiries")

urlpatterns = [
    path("health/", HealthCheckView.as_view(), name="health-check"),
    # Public Showroom Endpoints
    path("vehicles/", VehicleListView.as_view(), name="vehicle-list"),
    path("vehicles/compare/", VehicleCompareView.as_view(), name="vehicle-compare"),
    path("vehicles/<slug:slug>/", VehicleDetailView.as_view(), name="vehicle-detail"),
    path("branches/", BranchListView.as_view(), name="branch-list"),
    path("pre-owned/", PreOwnedListView.as_view(), name="pre-owned-list"),
    path("offers/", OfferListView.as_view(), name="offer-list"),
    path("bookings/", PublicBookingCreateView.as_view(), name="booking-create"),
    path("enquiries/", PublicEnquiryCreateView.as_view(), name="enquiry-create"),
    path("emi-calculate/", EMICalculateView.as_view(), name="emi-calculate"),
    # Auth
    path("auth/token/", TokenObtainPairView.as_view(), name="token-obtain-pair"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("auth/me/", CurrentUserView.as_view(), name="auth-me"),
    path("auth/register/", UserRegistrationView.as_view(), name="register"),
    # Admin Dashboard
    path("admin/overview/", AdminOverviewView.as_view(), name="admin-overview"),
        path("admin/", include(admin_router.urls)),

    # Django HTML Authentication Pages
    path("register/", register_page, name="showroom-register"),
    path("login/", login_page, name="showroom-login"),
    path("logout/", logout_page, name="showroom-logout"),
]

