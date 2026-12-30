"""DRF Serializers for Fortuner Motors."""
from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import (
    Booking,
    Branch,
    CompetitorComparison,
    Enquiry,
    Offer,
    PreOwnedVehicle,
    Vehicle,
    VehicleVariant,
)

User = get_user_model()


class VehicleVariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = VehicleVariant
        fields = [
            "id",
            "vehicle",
            "name",
            "fuel_type",
            "transmission",
            "drivetrain",
            "engine_label",
            "power_bhp",
            "torque_nm",
            "ex_showroom_inr",
            "is_locally_assembled",
            "highlights",
        ]


class CompetitorComparisonSerializer(serializers.ModelSerializer):
    class Meta:
        model = CompetitorComparison
        fields = [
            "id",
            "competitor_name",
            "brand",
            "price_range_inr",
            "engine",
            "power_bhp",
            "torque_nm",
            "drivetrain",
            "ground_clearance_mm",
            "verdict_summary",
        ]


class VehicleListSerializer(serializers.ModelSerializer):
    variant_count = serializers.IntegerField(source="variants.count", read_only=True)

    class Meta:
        model = Vehicle
        fields = [
            "id",
            "slug",
            "name",
            "brand",
            "model_line",
            "generation",
            "year_range",
            "is_featured_hero",
            "is_new_car_available",
            "display_order",
            "tagline",
            "ex_showroom_min_inr",
            "ex_showroom_max_inr",
            "price_note",
            "hero_image_url",
            "specs",
            "colors",
            "variant_count",
        ]


class VehicleDetailSerializer(serializers.ModelSerializer):
    variants = VehicleVariantSerializer(many=True, read_only=True)
    competitors = CompetitorComparisonSerializer(many=True, read_only=True)

    class Meta:
        model = Vehicle
        fields = [
            "id",
            "slug",
            "name",
            "brand",
            "model_line",
            "generation",
            "year_range",
            "is_featured_hero",
            "is_new_car_available",
            "display_order",
            "tagline",
            "description",
            "ex_showroom_min_inr",
            "ex_showroom_max_inr",
            "price_note",
            "hero_image_url",
            "interior_image_url",
            "gallery_images",
            "specs",
            "colors",
            "accessory_packs",
            "interior_hotspots",
            "variants",
            "competitors",
        ]


class BranchSerializer(serializers.ModelSerializer):
    class Meta:
        model = Branch
        fields = "__all__"


class PreOwnedVehicleSerializer(serializers.ModelSerializer):
    branch_name = serializers.CharField(source="branch.name", read_only=True, default=None)
    branch_city = serializers.CharField(source="branch.city", read_only=True, default=None)

    class Meta:
        model = PreOwnedVehicle
        fields = [
            "id",
            "title",
            "brand",
            "model_name",
            "generation",
            "year",
            "mileage_km",
            "fuel_type",
            "transmission",
            "drivetrain",
            "color",
            "registration_city",
            "owners_count",
            "price_inr",
            "branch",
            "branch_name",
            "branch_city",
            "image_url",
            "inspection_score",
            "warranty_months",
            "is_available",
            "created_at",
        ]


class OfferSerializer(serializers.ModelSerializer):
    vehicle_name = serializers.CharField(source="vehicle.name", read_only=True, default=None)

    class Meta:
        model = Offer
        fields = [
            "id",
            "title",
            "subtitle",
            "vehicle",
            "vehicle_name",
            "discount_summary",
            "valid_until",
            "terms",
            "is_active",
            "created_at",
        ]


class BookingSerializer(serializers.ModelSerializer):
    vehicle_name = serializers.CharField(source="vehicle.name", read_only=True, default=None)
    branch_name = serializers.CharField(source="branch.name", read_only=True, default=None)

    class Meta:
        model = Booking
        fields = [
            "id",
            "reference_code",
            "booking_type",
            "customer_name",
            "customer_email",
            "customer_phone",
            "city",
            "vehicle",
            "vehicle_name",
            "variant_name",
            "branch",
            "branch_name",
            "preferred_date",
            "preferred_time",
            "configuration_json",
            "status",
            "notes",
            "created_at",
        ]
        read_only_fields = ["reference_code", "created_at"]


class PublicBookingCreateSerializer(BookingSerializer):
    """Public booking creation forces initial status='pending'."""

    class Meta(BookingSerializer.Meta):
        read_only_fields = ["reference_code", "status", "created_at"]


class EnquirySerializer(serializers.ModelSerializer):
    class Meta:
        model = Enquiry
        fields = "__all__"
        read_only_fields = ["reference_code", "created_at"]


class PublicEnquiryCreateSerializer(EnquirySerializer):
    """Public enquiry creation forces initial status='new'."""

    class Meta(EnquirySerializer.Meta):
        read_only_fields = ["reference_code", "status", "created_at"]


class EMICalculationSerializer(serializers.Serializer):
    vehicle_price_inr = serializers.IntegerField(min_value=100000)
    down_payment_inr = serializers.IntegerField(min_value=0)
    annual_interest_rate = serializers.FloatField(min_value=0.1, max_value=30.0)
    tenure_months = serializers.IntegerField(min_value=6, max_value=120)

    def validate(self, attrs):
        if attrs["down_payment_inr"] >= attrs["vehicle_price_inr"]:
            raise serializers.ValidationError(
                {"down_payment_inr": "Down payment must be less than the vehicle price."}
            )
        return attrs


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "is_staff", "is_superuser"]
from django.contrib.auth.password_validation import validate_password

class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        validators=[validate_password]
    )

    class Meta:
        model = User
        fields = ["username", "email", "password"]

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )
        return value

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)