"""Database models for Fortuner Motors luxury showroom."""
import uuid
from django.core.validators import MinValueValidator, RegexValidator
from django.db import models


def _generate_ref(prefix: str) -> str:
    return f"FM-{prefix}-{uuid.uuid4().hex[:6].upper()}"


phone_validator = RegexValidator(
    regex=r"^[0-9+\-\s()]{7,20}$",
    message="Enter a valid phone number (7–20 digits).",
)


class Vehicle(models.Model):
    """Core vehicle model covering Land Rover Defender & Toyota Fortuner generations."""

    BRAND_CHOICES = [
        ("Land Rover", "Land Rover"),
        ("Toyota", "Toyota"),
    ]

    slug = models.SlugField(max_length=120, unique=True)
    name = models.CharField(max_length=160)
    brand = models.CharField(max_length=60, choices=BRAND_CHOICES)
    model_line = models.CharField(max_length=80)
    generation = models.CharField(max_length=80)
    year_range = models.CharField(max_length=40)
    is_featured_hero = models.BooleanField(default=False)
    is_new_car_available = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)
    tagline = models.CharField(max_length=220)
    description = models.TextField()

    ex_showroom_min_inr = models.BigIntegerField(
        validators=[MinValueValidator(0)],
        help_text="Minimum ex-showroom price in INR",
    )
    ex_showroom_max_inr = models.BigIntegerField(
        validators=[MinValueValidator(0)],
        help_text="Maximum ex-showroom price in INR",
    )
    price_note = models.CharField(max_length=160, default="Ex-Showroom India")

    hero_image_url = models.URLField(max_length=500)
    interior_image_url = models.URLField(max_length=500, blank=True)
    gallery_images = models.JSONField(default=list, blank=True)
    specs = models.JSONField(default=dict, blank=True)
    colors = models.JSONField(default=list, blank=True)
    accessory_packs = models.JSONField(default=list, blank=True)
    interior_hotspots = models.JSONField(default=list, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "id"]

    def __str__(self) -> str:
        return f"{self.name} ({self.generation})"


class VehicleVariant(models.Model):
    """Verified trim/powertrain variant for a vehicle."""

    vehicle = models.ForeignKey(
        Vehicle, on_delete=models.CASCADE, related_name="variants"
    )
    name = models.CharField(max_length=160)
    fuel_type = models.CharField(max_length=40)
    transmission = models.CharField(max_length=60)
    drivetrain = models.CharField(max_length=40)
    engine_label = models.CharField(max_length=120)
    power_bhp = models.CharField(max_length=40)
    torque_nm = models.CharField(max_length=40)
    ex_showroom_inr = models.BigIntegerField(validators=[MinValueValidator(0)])
    is_locally_assembled = models.BooleanField(default=False)
    highlights = models.JSONField(default=list, blank=True)

    class Meta:
        ordering = ["ex_showroom_inr", "id"]

    def __str__(self) -> str:
        return f"{self.vehicle.name} - {self.name}"


class CompetitorComparison(models.Model):
    """Verified competitor benchmark data for comparison tables."""

    vehicle = models.ForeignKey(
        Vehicle, on_delete=models.CASCADE, related_name="competitors"
    )
    competitor_name = models.CharField(max_length=140)
    brand = models.CharField(max_length=80)
    price_range_inr = models.CharField(max_length=100)
    engine = models.CharField(max_length=140)
    power_bhp = models.CharField(max_length=60)
    torque_nm = models.CharField(max_length=60)
    drivetrain = models.CharField(max_length=100)
    ground_clearance_mm = models.CharField(max_length=40)
    verdict_summary = models.TextField()

    class Meta:
        ordering = ["id"]

    def __str__(self) -> str:
        return f"{self.vehicle.name} vs {self.competitor_name}"


class Branch(models.Model):
    """Verified dealership showroom & service center branches."""

    BRANCH_TYPES = [
        ("Showroom & Service", "Showroom & Service"),
        ("Showroom & U-Trust", "Showroom & U-Trust"),
        ("Service Center", "Service Center"),
        ("Showroom", "Showroom"),
        ("Test Drive Experience Centre", "Test Drive Experience Centre"),
    ]

    name = models.CharField(max_length=160)
    city = models.CharField(max_length=80)
    state = models.CharField(max_length=80)
    address = models.TextField()
    pincode = models.CharField(max_length=12, blank=True)
    branch_type = models.CharField(
        max_length=40, choices=BRANCH_TYPES, default="Showroom & Service"
    )
    phone = models.CharField(max_length=40, blank=True)
    email = models.EmailField(blank=True)
    hours = models.CharField(max_length=100, default="09:30 AM – 07:30 PM (Mon–Sun)")
    map_query = models.CharField(max_length=255, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["state", "city", "name"]
        verbose_name_plural = "Branches"

    def __str__(self) -> str:
        return f"{self.name} ({self.city}, {self.state})"


class PreOwnedVehicle(models.Model):
    """Admin-managed certified pre-owned inventory (no fabricated stock)."""

    title = models.CharField(max_length=180)
    brand = models.CharField(max_length=60)
    model_name = models.CharField(max_length=100)
    generation = models.CharField(max_length=80, blank=True)
    year = models.PositiveIntegerField()
    mileage_km = models.PositiveIntegerField()
    fuel_type = models.CharField(max_length=40)
    transmission = models.CharField(max_length=60)
    drivetrain = models.CharField(max_length=40)
    color = models.CharField(max_length=60)
    registration_city = models.CharField(max_length=80)
    owners_count = models.PositiveSmallIntegerField(default=1)
    price_inr = models.BigIntegerField(validators=[MinValueValidator(0)])
    branch = models.ForeignKey(
        Branch, on_delete=models.SET_NULL, null=True, blank=True, related_name="pre_owned"
    )
    image_url = models.URLField(max_length=500, blank=True)
    inspection_score = models.CharField(max_length=40, default="200-Point Certified")
    warranty_months = models.PositiveSmallIntegerField(default=12)
    is_available = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.year} {self.title}"


class Offer(models.Model):
    """Admin-managed dealership offers (no fabricated promotions)."""

    title = models.CharField(max_length=180)
    subtitle = models.CharField(max_length=240, blank=True)
    vehicle = models.ForeignKey(
        Vehicle, on_delete=models.SET_NULL, null=True, blank=True, related_name="offers"
    )
    discount_summary = models.CharField(max_length=160)
    valid_until = models.DateField(null=True, blank=True)
    terms = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.title


class Booking(models.Model):
    """Customer bookings for test drives, service, virtual showroom, finance & insurance."""

    BOOKING_TYPES = [
        ("test_drive", "Test Drive"),
        ("service", "Service & Maintenance"),
        ("virtual_tour", "Virtual Showroom Session"),
        ("finance_consult", "Finance Consultation"),
        ("insurance_quote", "Insurance Quote"),
    ]
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("confirmed", "Confirmed"),
        ("completed", "Completed"),
        ("cancelled", "Cancelled"),
    ]

    reference_code = models.CharField(max_length=24, unique=True, editable=False)
    booking_type = models.CharField(max_length=30, choices=BOOKING_TYPES)
    customer_name = models.CharField(max_length=120)
    customer_email = models.EmailField()
    customer_phone = models.CharField(max_length=20, validators=[phone_validator])
    city = models.CharField(max_length=80)
    vehicle = models.ForeignKey(
        Vehicle, on_delete=models.SET_NULL, null=True, blank=True, related_name="bookings"
    )
    variant_name = models.CharField(max_length=160, blank=True)
    branch = models.ForeignKey(
        Branch, on_delete=models.SET_NULL, null=True, blank=True, related_name="bookings"
    )
    preferred_date = models.DateField()
    preferred_time = models.CharField(max_length=30, default="11:00 AM")
    configuration_json = models.JSONField(default=dict, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.reference_code:
            self.reference_code = _generate_ref("BK")
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.reference_code} - {self.customer_name}"


class Enquiry(models.Model):
    """Customer enquiries across sales, pre-owned, insurance, finance, and contact."""

    ENQUIRY_TYPES = [
        ("general", "General"),
        ("sales", "New Car Sales"),
        ("pre_owned", "Pre-Owned"),
        ("insurance", "Insurance"),
        ("finance", "Finance"),
        ("service", "Service"),
    ]
    STATUS_CHOICES = [
        ("new", "New"),
        ("in_progress", "In Progress"),
        ("resolved", "Resolved"),
    ]

    reference_code = models.CharField(max_length=24, unique=True, editable=False)
    enquiry_type = models.CharField(max_length=24, choices=ENQUIRY_TYPES, default="general")
    name = models.CharField(max_length=120)
    email = models.EmailField()
    phone = models.CharField(max_length=20, validators=[phone_validator])
    subject = models.CharField(max_length=180)
    message = models.TextField()
    vehicle_interest = models.CharField(max_length=160, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="new")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name_plural = "Enquiries"

    def save(self, *args, **kwargs):
        if not self.reference_code:
            self.reference_code = _generate_ref("ENQ")
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.reference_code} - {self.subject}"
