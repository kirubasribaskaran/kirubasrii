"""Comprehensive API tests for Fortuner Motors."""
from datetime import date, timedelta
from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from showroom.models import Booking, Branch, Enquiry, Offer, PreOwnedVehicle, Vehicle

User = get_user_model()


class ShowroomAPITests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_showroom")
        cls.admin = User.objects.get(username="admin")
        cls.customer = User.objects.create_user(
            username="customer1", email="c1@example.com", password="UserPass123!"
        )

    def test_health_check(self):
        res = self.client.get(reverse("health-check"))
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["status"], "ok")

    def test_seeded_vehicles_include_defender_and_all_fortuner_generations(self):
        res = self.client.get(reverse("vehicle-list"))
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        slugs = {v["slug"] for v in res.data["results"]}
        expected = {
            "land-rover-defender",
            "toyota-fortuner-legender",
            "toyota-fortuner-gen2-facelift",
            "toyota-fortuner-gen2",
            "toyota-fortuner-gen1-facelift",
            "toyota-fortuner-gen1",
        }
        self.assertTrue(expected.issubset(slugs))

    def test_vehicle_detail_and_compare(self):
        detail_res = self.client.get(
            reverse("vehicle-detail", kwargs={"slug": "land-rover-defender"})
        )
        self.assertEqual(detail_res.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(detail_res.data["variants"]), 4)
        self.assertGreaterEqual(len(detail_res.data["competitors"]), 2)

        compare_res = self.client.get(
            reverse("vehicle-compare") + "?slugs=land-rover-defender,toyota-fortuner-legender"
        )
        self.assertEqual(compare_res.status_code, status.HTTP_200_OK)
        self.assertEqual(compare_res.data["count"], 2)

    def test_branches_and_empty_pre_owned_and_offers(self):
        branches_res = self.client.get(reverse("branch-list"))
        self.assertEqual(branches_res.status_code, status.HTTP_200_OK)
        self.assertEqual(branches_res.data["count"], 7)

        pre_owned_res = self.client.get(reverse("pre-owned-list"))
        self.assertEqual(pre_owned_res.status_code, status.HTTP_200_OK)
        self.assertEqual(pre_owned_res.data["count"], 0)

        offers_res = self.client.get(reverse("offer-list"))
        self.assertEqual(offers_res.status_code, status.HTTP_200_OK)
        self.assertEqual(offers_res.data["count"], 0)

    def test_emi_calculator(self):
        res = self.client.post(
            reverse("emi-calculate"),
            {
                "vehicle_price_inr": 9900000,
                "down_payment_inr": 1900000,
                "annual_interest_rate": 9.0,
                "tenure_months": 60,
            },
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["principal_inr"], 8000000)
        self.assertGreater(res.data["monthly_emi_inr"], 160000)

    def test_public_booking_and_enquiry_creation(self):
        defender = Vehicle.objects.get(slug="land-rover-defender")
        branch = Branch.objects.first()

        booking_res = self.client.post(
            reverse("booking-create"),
            {
                "booking_type": "test_drive",
                "customer_name": "Aarav Sharma",
                "customer_email": "aarav@example.com",
                "customer_phone": "+91 9876543210",
                "city": "Hyderabad",
                "vehicle": defender.id,
                "variant_name": "110 2.0L Petrol X-Dynamic HSE",
                "branch": branch.id,
                "preferred_date": (date.today() + timedelta(days=3)).isoformat(),
                "preferred_time": "11:00 AM",
                "status": "confirmed",  # should be ignored and forced to pending
            },
            format="json",
        )
        self.assertEqual(booking_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(booking_res.data["reference_code"].startswith("FM-BK-"))
        self.assertEqual(booking_res.data["status"], "pending")

        enq_res = self.client.post(
            reverse("enquiry-create"),
            {
                "enquiry_type": "finance",
                "name": "Meera Nair",
                "email": "meera@example.com",
                "phone": "9845012345",
                "subject": "Defender 110 Corporate Lease",
                "message": "Interested in 60-month corporate lease options.",
                "vehicle_interest": "Land Rover Defender 110",
            },
            format="json",
        )
        self.assertEqual(enq_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(enq_res.data["reference_code"].startswith("FM-ENQ-"))
        self.assertEqual(enq_res.data["status"], "new")

    def test_admin_permissions_and_crud(self):
        # Unauthenticated blocked
        res = self.client.get(reverse("admin-overview"))
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

        # Non-staff user blocked
        self.client.force_authenticate(user=self.customer)
        res = self.client.get(reverse("admin-overview"))
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

        # Admin JWT login and overview
        self.client.force_authenticate(user=None)
        token_res = self.client.post(
            reverse("token-obtain-pair"),
            {"username": "admin", "password": "ChangeMe@2026!"},
            format="json",
        )
        self.assertEqual(token_res.status_code, status.HTTP_200_OK)
        access = token_res.data["access"]

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        overview_res = self.client.get(reverse("admin-overview"))
        self.assertEqual(overview_res.status_code, status.HTTP_200_OK)
        self.assertEqual(overview_res.data["metrics"]["vehicles"], 6)

        # Admin can create pre-owned vehicle and offer
        branch = Branch.objects.first()
        po_res = self.client.post(
            "/api/admin/pre-owned/",
            {
                "title": "Toyota Fortuner 2.8 4x4 AT",
                "brand": "Toyota",
                "model_name": "Fortuner",
                "generation": "Gen 2 Facelift",
                "year": 2023,
                "mileage_km": 18500,
                "fuel_type": "Diesel",
                "transmission": "Automatic",
                "drivetrain": "4x4",
                "color": "Attitude Black",
                "registration_city": "Hyderabad",
                "owners_count": 1,
                "price_inr": 4250000,
                "branch": branch.id,
            },
            format="json",
        )
        self.assertEqual(po_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(PreOwnedVehicle.objects.count(), 1)
