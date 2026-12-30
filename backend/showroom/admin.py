"""Django Admin registration for Fortuner Motors."""
from django.contrib import admin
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

admin.site.register(Vehicle)
admin.site.register(VehicleVariant)
admin.site.register(CompetitorComparison)
admin.site.register(Branch)
admin.site.register(PreOwnedVehicle)
admin.site.register(Offer)
admin.site.register(Booking)
admin.site.register(Enquiry)
