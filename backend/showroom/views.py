"""API Views for Fortuner Motors."""
from django.db import connection
from django.db.models import Count
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, generics, status, viewsets
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import login, logout
from django.contrib.auth.forms import AuthenticationForm
from django.shortcuts import render, redirect
from django.contrib import messages

from .forms import UserRegisterForm

from .models import (
    Booking,
    Branch,
    Enquiry,
    Offer,
    PreOwnedVehicle,
    Vehicle,
    VehicleVariant,
)
from .serializers import (
    BookingSerializer,
    BranchSerializer,
    EMICalculationSerializer,
    EnquirySerializer,
    OfferSerializer,
    PreOwnedVehicleSerializer,
    PublicBookingCreateSerializer,
    PublicEnquiryCreateSerializer,
    UserProfileSerializer,
    VehicleDetailSerializer,
    VehicleListSerializer,
    VehicleVariantSerializer,
    UserRegistrationSerializer,
)


class HealthCheckView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        return Response({"status": "ok", "service": "fortuner-motors-api", "database": "connected"})


class VehicleListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    queryset = Vehicle.objects.prefetch_related("variants").all()
    serializer_class = VehicleListSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ["brand", "model_line", "generation", "is_featured_hero", "is_new_car_available"]
    search_fields = ["name", "brand", "model_line", "generation", "tagline", "description"]
    ordering_fields = ["display_order", "ex_showroom_min_inr", "name"]
    ordering = ["display_order", "id"]


class VehicleDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    queryset = Vehicle.objects.prefetch_related("variants", "competitors").all()
    serializer_class = VehicleDetailSerializer
    lookup_field = "slug"


class VehicleCompareView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        slugs_param = request.query_params.get("slugs", "")
        slugs = [s.strip() for s in slugs_param.split(",") if s.strip()][:4]
        qs = Vehicle.objects.prefetch_related("variants", "competitors")
        if slugs:
            qs = qs.filter(slug__in=slugs)
        else:
            qs = qs.filter(is_new_car_available=True)[:3]
        serializer = VehicleDetailSerializer(qs, many=True)
        return Response({"count": len(serializer.data), "vehicles": serializer.data})


class BranchListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    queryset = Branch.objects.filter(is_active=True)
    serializer_class = BranchSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ["state", "city", "branch_type"]
    search_fields = ["name", "city", "state", "address", "pincode"]


class PreOwnedListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    queryset = PreOwnedVehicle.objects.select_related("branch").filter(is_available=True)
    serializer_class = PreOwnedVehicleSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ["brand", "fuel_type", "transmission", "drivetrain", "year"]
    search_fields = ["title", "brand", "model_name", "generation", "registration_city"]
    ordering_fields = ["price_inr", "year", "mileage_km", "created_at"]


class OfferListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    queryset = Offer.objects.select_related("vehicle").filter(is_active=True)
    serializer_class = OfferSerializer


class PublicBookingCreateView(generics.CreateAPIView):
    permission_classes = [AllowAny]
    queryset = Booking.objects.all()
    serializer_class = PublicBookingCreateSerializer


class PublicEnquiryCreateView(generics.CreateAPIView):
    permission_classes = [AllowAny]
    queryset = Enquiry.objects.all()
    serializer_class = PublicEnquiryCreateSerializer


class EMICalculateView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = EMICalculationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        principal = data["vehicle_price_inr"] - data["down_payment_inr"]
        monthly_rate = (data["annual_interest_rate"] / 12.0) / 100.0
        n = data["tenure_months"]

        factor = (1 + monthly_rate) ** n
        emi = principal * monthly_rate * factor / (factor - 1)
        total_payment = emi * n
        total_interest = total_payment - principal

        return Response(
            {
                "principal_inr": round(principal),
                "monthly_emi_inr": round(emi),
                "total_interest_inr": round(total_interest),
                "total_payable_inr": round(total_payment),
                "tenure_months": n,
                "annual_interest_rate": data["annual_interest_rate"],
            }
        )


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserProfileSerializer(request.user).data)

class UserRegistrationView(generics.CreateAPIView):
    serializer_class = UserRegistrationSerializer
    permission_classes = [AllowAny]


class AdminOverviewView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        booking_counts = dict(
            Booking.objects.values("status").annotate(c=Count("id")).values_list("status", "c")
        )
        enquiry_counts = dict(
            Enquiry.objects.values("status").annotate(c=Count("id")).values_list("status", "c")
        )
        return Response(
            {
                "metrics": {
                    "vehicles": Vehicle.objects.count(),
                    "variants": VehicleVariant.objects.count(),
                    "pre_owned_available": PreOwnedVehicle.objects.filter(is_available=True).count(),
                    "branches_active": Branch.objects.filter(is_active=True).count(),
                    "offers_active": Offer.objects.filter(is_active=True).count(),
                    "bookings_total": Booking.objects.count(),
                    "bookings_by_status": booking_counts,
                    "enquiries_total": Enquiry.objects.count(),
                    "enquiries_by_status": enquiry_counts,
                },
                "recent_bookings": BookingSerializer(Booking.objects.all()[:5], many=True).data,
                "recent_enquiries": EnquirySerializer(Enquiry.objects.all()[:5], many=True).data,
            }
        )


class AdminVehicleViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUser]
    queryset = Vehicle.objects.prefetch_related("variants", "competitors").all()
    serializer_class = VehicleDetailSerializer


class AdminVariantViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUser]
    queryset = VehicleVariant.objects.select_related("vehicle").all()
    serializer_class = VehicleVariantSerializer


class AdminBranchViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUser]
    queryset = Branch.objects.all()
    serializer_class = BranchSerializer


class AdminPreOwnedViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUser]
    queryset = PreOwnedVehicle.objects.select_related("branch").all()
    serializer_class = PreOwnedVehicleSerializer


class AdminOfferViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUser]
    queryset = Offer.objects.select_related("vehicle").all()
    serializer_class = OfferSerializer


class AdminBookingViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUser]
    queryset = Booking.objects.select_related("vehicle", "branch").all()
    serializer_class = BookingSerializer


class AdminEnquiryViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUser]
    queryset = Enquiry.objects.all()
    serializer_class = EnquirySerializer


# Django HTML Authentication Views

def register_page(request):
    if request.user.is_authenticated:
        return redirect("/")

    if request.method == "POST":
        form = UserRegisterForm(request.POST)

        if form.is_valid():
            user = form.save()
            login(request, user)
            messages.success(request, "Account created successfully!")
            return redirect("showroom-login")
    else:
        form = UserRegisterForm()

    return render(
        request,
        "showroom/register.html",
        {"form": form}
    )


def login_page(request):
    if request.user.is_authenticated:
        return redirect("/")

    if request.method == "POST":
        form = AuthenticationForm(request, data=request.POST)

        if form.is_valid():
            user = form.get_user()
            login(request, user)
            messages.success(request, "Login successful!")
            return redirect("/")
    else:
        form = AuthenticationForm()

    return render(
        request,
        "showroom/login.html",
        {"form": form}
    )


def logout_page(request):
    if request.method == "POST":
        logout(request)
    return redirect("showroom-login")

