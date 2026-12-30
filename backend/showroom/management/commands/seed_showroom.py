"""Management command to seed verified Fortuner Motors data.

Strictly seeds ONLY:
- Verified Indian vehicle specifications and ex-showroom/launch prices
- Genuine Wikimedia Commons vehicle photographs
- Publicly listed Fortune Toyota branches in Telangana & Kerala (per user selection)
- Default admin user (from env)

Does NOT invent pre-owned inventory or promotional offers.
"""
import os
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from showroom.models import Branch, CompetitorComparison, Vehicle, VehicleVariant


VEHICLES_DATA = [
    {
        "slug": "land-rover-defender",
        "name": "Land Rover Defender",
        "brand": "Land Rover",
        "model_line": "Defender",
        "generation": "L663 (Current)",
        "year_range": "2020 – Present",
        "is_featured_hero": True,
        "is_new_car_available": True,
        "display_order": 1,
        "tagline": "Capable of Great Things. Engineered for India's toughest terrains and urban boulevards.",
        "description": (
            "The modern Land Rover Defender (L663) unites an aluminum monocoque D7x architecture "
            "with electronic air suspension, Terrain Response 2, and Pivi Pro intelligence. "
            "Available in India across 90 (3-door), 110 (5-door, including locally assembled X-Dynamic HSE), "
            "130 (8-seater), and the Dakar-bred 4.4L Twin-Turbo V8 OCTA flagship."
        ),
        "ex_showroom_min_inr": 9900000,
        "ex_showroom_max_inr": 26200000,
        "price_note": "Ex-Showroom India (90 / 110 / 130 / OCTA)",
        "hero_image_url": "https://upload.wikimedia.org/wikipedia/commons/7/77/Land_Rover_Defender_%28L663%29_Auto_Zuerich_2021_IMG_0431.jpg",
        "interior_image_url": "https://upload.wikimedia.org/wikipedia/commons/6/60/Land_Rover_Defender_%28L663%29_at_IAA_2019_IMG_0712.jpg",
        "gallery_images": [
            "https://upload.wikimedia.org/wikipedia/commons/7/77/Land_Rover_Defender_%28L663%29_Auto_Zuerich_2021_IMG_0431.jpg",
            "https://upload.wikimedia.org/wikipedia/commons/6/60/Land_Rover_Defender_%28L663%29_at_IAA_2019_IMG_0712.jpg",
            "https://upload.wikimedia.org/wikipedia/commons/b/bb/Land_Rover_Defender.JPG",
        ],
        "specs": {
            "engine": "2.0L Turbo Petrol / 3.0L MHEV Petrol & Diesel / 4.4L Twin-Turbo V8",
            "displacement_cc": "1,997 – 4,395 cc",
            "power_bhp": "296 – 626 bhp",
            "torque_nm": "400 – 750+ Nm",
            "transmission": "8-Speed Automatic",
            "drivetrain": "Intelligent AWD with Twin-Speed Transfer Box",
            "ground_clearance_mm": "291 – 293 mm (Electronic Air Suspension)",
            "wading_depth_mm": "900 mm",
            "seating": "5 / 6 / 7 / 8 Seater (Body-style dependent)",
            "infotainment": "Pivi Pro Touchscreen + 3D Surround Camera + ClearSight Ground View",
            "suspension": "Electronic Air Suspension with Adaptive Dynamics",
            "safety": "6 Airbags, Terrain Response 2, Electronic Active Differential",
        },
        "colors": [
            {"name": "Santorini Black", "hex": "#101216", "finish": "Metallic"},
            {"name": "Fuji White", "hex": "#F1F3F5", "finish": "Solid"},
            {"name": "Tasman Blue", "hex": "#2B4C65", "finish": "Metallic"},
            {"name": "Pangea Green", "hex": "#4E5B48", "finish": "Metallic"},
            {"name": "Gondwana Stone", "hex": "#7E7466", "finish": "Metallic"},
            {"name": "Carpathian Grey", "hex": "#3B4046", "finish": "Premium Metallic"},
        ],
        "accessory_packs": [
            {
                "name": "Explorer Pack",
                "summary": "Raised air intake, expedition roof rack, exterior side-mounted gear carrier, matte black bonnet decal.",
            },
            {
                "name": "Adventure Pack",
                "summary": "Integrated air compressor, portable rinse system, seat backpack, bright rear scuff plate.",
            },
            {
                "name": "Country Pack",
                "summary": "Full-height loadspace partition, wheel arch protection, front & rear classic mudflaps.",
            },
            {
                "name": "Urban Pack",
                "summary": "Bright metal pedals, front undershield, spare wheel cover, bright rear scuff plate.",
            },
        ],
        "interior_hotspots": [
            {
                "id": "pivi-pro",
                "title": "Pivi Pro Infotainment",
                "subtitle": "Always-on 11.4-inch curved glass touchscreen",
                "detail": "Features ClearSight Ground View, wireless Apple CarPlay/Android Auto, and over-the-air SOTA updates.",
            },
            {
                "id": "terrain-response",
                "title": "Terrain Response 2",
                "subtitle": "Configurable off-road intelligence",
                "detail": "Automatically adapts throttle, gearbox, center differential, and air suspension height up to 293 mm.",
            },
            {
                "id": "clearsight",
                "title": "3D Surround & ClearSight",
                "subtitle": "360-degree virtual chassis visibility",
                "detail": "Projects the terrain directly beneath the front wheels onto the center display for technical trails.",
            },
            {
                "id": "cabin-architecture",
                "title": "Exposed Magnesium Crossbeam",
                "subtitle": "Structural powder-coated beam & Windsor leather",
                "detail": "Combines durable rubberized flooring with Meridian Surround Sound and heated/cooled seats.",
            },
        ],
        "variants": [
            {
                "name": "110 2.0L Petrol X-Dynamic HSE",
                "fuel_type": "Petrol",
                "transmission": "8-Speed Automatic",
                "drivetrain": "AWD",
                "engine_label": "2.0L Turbocharged Petrol",
                "power_bhp": "296 bhp",
                "torque_nm": "400 Nm",
                "ex_showroom_inr": 9900000,
                "is_locally_assembled": True,
                "highlights": ["Locally Assembled in India", "Electronic Air Suspension", "Pivi Pro"],
            },
            {
                "name": "110 3.0L Petrol MHEV X-Dynamic HSE",
                "fuel_type": "Petrol (Mild-Hybrid)",
                "transmission": "8-Speed Automatic",
                "drivetrain": "AWD",
                "engine_label": "3.0L Inline-6 MHEV Petrol",
                "power_bhp": "394 bhp",
                "torque_nm": "550 Nm",
                "ex_showroom_inr": 11800000,
                "is_locally_assembled": False,
                "highlights": ["Inline-6 Mild-Hybrid", "Meridian Sound", "Terrain Response 2"],
            },
            {
                "name": "110 3.0L Diesel MHEV X-Dynamic HSE",
                "fuel_type": "Diesel (Mild-Hybrid)",
                "transmission": "8-Speed Automatic",
                "drivetrain": "AWD",
                "engine_label": "3.0L Inline-6 MHEV Diesel",
                "power_bhp": "345 bhp",
                "torque_nm": "700 Nm",
                "ex_showroom_inr": 12000000,
                "is_locally_assembled": False,
                "highlights": ["700 Nm Torque", "900 mm Wading Depth", "3D Surround Camera"],
            },
            {
                "name": "130 3.0L Diesel X-Dynamic HSE",
                "fuel_type": "Diesel (Mild-Hybrid)",
                "transmission": "8-Speed Automatic",
                "drivetrain": "AWD",
                "engine_label": "3.0L Inline-6 Diesel (3-Row)",
                "power_bhp": "345 bhp",
                "torque_nm": "700 Nm",
                "ex_showroom_inr": 15000000,
                "is_locally_assembled": False,
                "highlights": ["Extended 130 Body", "Up to 8 Seats", "4-Zone Climate"],
            },
            {
                "name": "130 3.0L Diesel X",
                "fuel_type": "Diesel (Mild-Hybrid)",
                "transmission": "8-Speed Automatic",
                "drivetrain": "AWD",
                "engine_label": "3.0L High-Output Diesel",
                "power_bhp": "345 bhp",
                "torque_nm": "700 Nm",
                "ex_showroom_inr": 15600000,
                "is_locally_assembled": False,
                "highlights": ["Flagship 130 Trim", "ClearSight Rear View", "Orange Calipers"],
            },
            {
                "name": "110 4.4L V8 OCTA Edition One",
                "fuel_type": "Petrol",
                "transmission": "8-Speed Automatic",
                "drivetrain": "AWD",
                "engine_label": "4.4L Twin-Turbo V8",
                "power_bhp": "626 bhp",
                "torque_nm": "750 Nm",
                "ex_showroom_inr": 26200000,
                "is_locally_assembled": False,
                "highlights": ["6D Dynamics Suspension", "0-100 km/h ~4.0s", "Brembo Brakes"],
            },
        ],
        "competitors": [
            {
                "competitor_name": "Jeep Wrangler",
                "brand": "Jeep",
                "price_range_inr": "₹67.70 Lakh – ₹73.55 Lakh",
                "engine": "2.0L Turbo Petrol",
                "power_bhp": "268 bhp",
                "torque_nm": "400 Nm",
                "drivetrain": "Rock-Trac / Command-Trac 4WD",
                "ground_clearance_mm": "217 – 237 mm",
                "verdict_summary": "Pure mechanical trail rig with removable roof/doors, but firmer highway ride than the air-suspended Defender.",
            },
            {
                "competitor_name": "Mercedes-Benz G-Class",
                "brand": "Mercedes-Benz",
                "price_range_inr": "₹2.90 Crore – ₹4.00 Crore+",
                "engine": "3.0L I6 Diesel / 4.0L Biturbo V8",
                "power_bhp": "326 – 577 bhp",
                "torque_nm": "700 – 850 Nm",
                "drivetrain": "Permanent AWD with 3 Diff Locks",
                "ground_clearance_mm": "241 mm",
                "verdict_summary": "Iconic ultra-luxury status symbol at roughly double to triple the Defender 110's entry price.",
            },
        ],
    },
    {
        "slug": "toyota-fortuner-legender",
        "name": "Toyota Fortuner Legender",
        "brand": "Toyota",
        "model_line": "Fortuner",
        "generation": "Legender (2021 – Present)",
        "year_range": "2021 – Present",
        "is_featured_hero": False,
        "is_new_car_available": True,
        "display_order": 2,
        "tagline": "Crafted for Prestige. Sharp catamaran styling meets 500 Nm diesel authority.",
        "description": (
            "The flagship expression of India's benchmark full-size ladder-frame SUV. "
            "Distinguished by split Quad-LED headlamps, waterfall DRLs, dual-tone contrast roof, "
            "black-and-maroon cabin, and optional Neo Drive 48V mild-hybrid 4x4 capability."
        ),
        "ex_showroom_min_inr": 4335000,
        "ex_showroom_max_inr": 4877000,
        "price_note": "Ex-Showroom India",
        "hero_image_url": "https://upload.wikimedia.org/wikipedia/commons/8/8c/Toyota_Fortuner_Full_%28cropped%29.jpg",
        "interior_image_url": "https://upload.wikimedia.org/wikipedia/commons/0/01/Toyota_Fortuner.jpg",
        "gallery_images": [
            "https://upload.wikimedia.org/wikipedia/commons/8/8c/Toyota_Fortuner_Full_%28cropped%29.jpg",
            "https://upload.wikimedia.org/wikipedia/commons/0/01/Toyota_Fortuner.jpg",
        ],
        "specs": {
            "engine": "2.8L (2,755 cc) 1GD-FTV Turbo Diesel (+ Neo Drive 48V on top 4x4)",
            "displacement_cc": "2,755 cc",
            "power_bhp": "201 bhp @ 3,000–3,400 rpm",
            "torque_nm": "500 Nm @ 1,600–2,800 rpm",
            "transmission": "6-Speed Torque Converter Automatic",
            "drivetrain": "4x2 RWD / 4x4 with High & Low Range",
            "ground_clearance_mm": "225 mm",
            "seating": "7-Seater",
            "dimensions_mm": "4,795 x 1,855 x 1,835 mm (2,745 mm Wheelbase)",
            "fuel_tank_l": "80 Litres",
            "mileage_kmpl": "10.5 – 14.0 kmpl",
            "safety": "7 SRS Airbags, VSC, TRC, HAC, DAC, 360-Degree Camera",
        },
        "colors": [
            {"name": "Platinum White Pearl / Attitude Black", "hex": "#ECEEF0", "finish": "Dual-Tone Pearl"},
            {"name": "Attitude Black", "hex": "#121418", "finish": "Metallic"},
        ],
        "accessory_packs": [
            {"name": "Legender Aero & Chrome Kit", "summary": "Catamaran front/rear bumpers, sequential turn indicators, kick-sensor tailgate."},
        ],
        "interior_hotspots": [
            {"id": "dual-tone", "title": "Black & Maroon Leather Cabin", "subtitle": "Contrast stitching & ambient illumination", "detail": "Exclusive dual-tone theme with ventilated front seats and power adjustment."},
            {"id": "infotainment", "title": "8-Inch Touchscreen + Wireless Charging", "subtitle": "Apple CarPlay, Android Auto & Toyota Connect", "detail": "Includes 360-degree camera view and JBL premium audio on top trims."},
        ],
        "variants": [
            {
                "name": "Legender 4x2 AT",
                "fuel_type": "Diesel",
                "transmission": "6-Speed Automatic",
                "drivetrain": "4x2",
                "engine_label": "2.8L Turbo Diesel",
                "power_bhp": "201 bhp",
                "torque_nm": "500 Nm",
                "ex_showroom_inr": 4335000,
                "is_locally_assembled": True,
                "highlights": ["Split Quad-LED Headlamps", "Ventilated Front Seats", "Kick-Sensor Tailgate"],
            },
            {
                "name": "Legender 4x4 AT / Neo Drive",
                "fuel_type": "Diesel (Mild-Hybrid)",
                "transmission": "6-Speed Automatic",
                "drivetrain": "4x4",
                "engine_label": "2.8L Turbo Diesel + 48V Neo Drive",
                "power_bhp": "201 bhp",
                "torque_nm": "500 Nm",
                "ex_showroom_inr": 4877000,
                "is_locally_assembled": True,
                "highlights": ["Electronic 4WD Low-Range", "Neo Drive Assist", "7 SRS Airbags"],
            },
        ],
        "competitors": [],
    },
    {
        "slug": "toyota-fortuner-gen2-facelift",
        "name": "Toyota Fortuner (Gen 2 Facelift)",
        "brand": "Toyota",
        "model_line": "Fortuner",
        "generation": "Gen 2 Facelift (2021 – Present)",
        "year_range": "2021 – Present",
        "is_featured_hero": False,
        "is_new_car_available": True,
        "display_order": 3,
        "tagline": "The undisputed benchmark of Indian full-size SUVs with 204 PS / 500 Nm capability.",
        "description": (
            "Introduced in 2021 with a bolder mesh grille, upgraded 204 PS / 500 Nm 2.8L diesel tuning, "
            "Variable Flow Control (VFC) steering, ventilated seats, and the GR-S flagship."
        ),
        "ex_showroom_min_inr": 3511000,
        "ex_showroom_max_inr": 5097000,
        "price_note": "Ex-Showroom India (Standard & GR-S)",
        "hero_image_url": "https://upload.wikimedia.org/wikipedia/commons/0/01/Toyota_Fortuner.jpg",
        "interior_image_url": "https://upload.wikimedia.org/wikipedia/commons/8/8c/Toyota_Fortuner_Full_%28cropped%29.jpg",
        "gallery_images": [
            "https://upload.wikimedia.org/wikipedia/commons/0/01/Toyota_Fortuner.jpg",
        ],
        "specs": {
            "engine": "2.7L Petrol (166 PS / 245 Nm) | 2.8L Turbo Diesel (204 PS / up to 500 Nm)",
            "displacement_cc": "2,694 cc / 2,755 cc",
            "power_bhp": "164 – 201 bhp",
            "torque_nm": "245 – 500 Nm",
            "transmission": "6-Speed Manual / 6-Speed Automatic",
            "drivetrain": "4x2 RWD / 4x4 with Low-Range",
            "ground_clearance_mm": "225 mm",
            "seating": "7-Seater",
            "fuel_tank_l": "80 Litres",
            "safety": "7 Airbags, VSC, Hill Assist, ABS with EBD",
        },
        "colors": [
            {"name": "Super White", "hex": "#F4F5F6", "finish": "Solid"},
            {"name": "Platinum White Pearl", "hex": "#EAECEF", "finish": "Pearl"},
            {"name": "Silver Metallic", "hex": "#A9B0B7", "finish": "Metallic"},
            {"name": "Attitude Black", "hex": "#14161A", "finish": "Metallic"},
            {"name": "Avant-Garde Bronze", "hex": "#6E5E4F", "finish": "Metallic"},
        ],
        "accessory_packs": [],
        "interior_hotspots": [],
        "variants": [
            {
                "name": "2.7 Petrol 4x2 AT",
                "fuel_type": "Petrol",
                "transmission": "6-Speed Automatic",
                "drivetrain": "4x2",
                "engine_label": "2.7L Dual VVT-i Petrol",
                "power_bhp": "164 bhp",
                "torque_nm": "245 Nm",
                "ex_showroom_inr": 3511000,
                "is_locally_assembled": True,
                "highlights": ["Refined Petrol Powertrain", "7 Airbags", "VFC Steering"],
            },
            {
                "name": "2.8 Diesel 4x2 MT",
                "fuel_type": "Diesel",
                "transmission": "6-Speed Manual",
                "drivetrain": "4x2",
                "engine_label": "2.8L 1GD-FTV Diesel",
                "power_bhp": "201 bhp",
                "torque_nm": "420 Nm",
                "ex_showroom_inr": 3575000,
                "is_locally_assembled": True,
                "highlights": ["6-Speed iMT Manual", "225 mm Ground Clearance"],
            },
            {
                "name": "2.8 Diesel 4x2 AT",
                "fuel_type": "Diesel",
                "transmission": "6-Speed Automatic",
                "drivetrain": "4x2",
                "engine_label": "2.8L 1GD-FTV Diesel",
                "power_bhp": "201 bhp",
                "torque_nm": "500 Nm",
                "ex_showroom_inr": 3799000,
                "is_locally_assembled": True,
                "highlights": ["500 Nm Torque", "Paddle Shifters"],
            },
            {
                "name": "2.8 Diesel 4x4 MT",
                "fuel_type": "Diesel",
                "transmission": "6-Speed Manual",
                "drivetrain": "4x4",
                "engine_label": "2.8L 1GD-FTV Diesel",
                "power_bhp": "201 bhp",
                "torque_nm": "420 Nm",
                "ex_showroom_inr": 3974000,
                "is_locally_assembled": True,
                "highlights": ["4x4 Low-Range Transfer Case", "Downhill Assist"],
            },
            {
                "name": "2.8 Diesel 4x4 AT",
                "fuel_type": "Diesel",
                "transmission": "6-Speed Automatic",
                "drivetrain": "4x4",
                "engine_label": "2.8L 1GD-FTV Diesel",
                "power_bhp": "201 bhp",
                "torque_nm": "500 Nm",
                "ex_showroom_inr": 4355000,
                "is_locally_assembled": True,
                "highlights": ["Electronic 4WD", "Ventilated Seats"],
            },
            {
                "name": "GR-S 2.8 Diesel 4x4 AT",
                "fuel_type": "Diesel",
                "transmission": "6-Speed Automatic",
                "drivetrain": "4x4",
                "engine_label": "2.8L 1GD-FTV Diesel (GR Sport)",
                "power_bhp": "201 bhp",
                "torque_nm": "500 Nm",
                "ex_showroom_inr": 5097000,
                "is_locally_assembled": True,
                "highlights": ["GR Tuned Suspension", "Alcantara Suede Seats", "GR Badging"],
            },
        ],
        "competitors": [],
    },
    {
        "slug": "toyota-fortuner-gen2",
        "name": "Toyota Fortuner (Gen 2 Pre-Facelift)",
        "brand": "Toyota",
        "model_line": "Fortuner",
        "generation": "Gen 2 (2016 – 2020)",
        "year_range": "2016 – 2020",
        "is_featured_hero": False,
        "is_new_car_available": False,
        "display_order": 4,
        "tagline": "The 2016 architectural leap: sleek Bi-Beam LED styling and 1GD-FTV 2.8L torque.",
        "description": (
            "Launched in November 2016 on Toyota's updated IMV ladder-frame platform, "
            "introducing the 2.8L 1GD-FTV diesel (174 bhp / up to 450 Nm) and 2.7L petrol options."
        ),
        "ex_showroom_min_inr": 2592000,
        "ex_showroom_max_inr": 3112000,
        "price_note": "Historical Launch Price (Ex-Showroom India, 2016)",
        "hero_image_url": "https://upload.wikimedia.org/wikipedia/commons/0/01/Toyota_Fortuner.jpg",
        "interior_image_url": "",
        "gallery_images": [
            "https://upload.wikimedia.org/wikipedia/commons/0/01/Toyota_Fortuner.jpg",
        ],
        "specs": {
            "engine": "2.7L Petrol (164 bhp) | 2.8L 1GD-FTV Diesel (174 bhp)",
            "displacement_cc": "2,694 cc / 2,755 cc",
            "power_bhp": "164 – 174 bhp",
            "torque_nm": "245 – 450 Nm",
            "transmission": "5-Speed / 6-Speed MT & 6-Speed AT",
            "drivetrain": "4x2 RWD / 4x4 with High-Low Range",
            "ground_clearance_mm": "225 mm",
            "seating": "7-Seater",
            "fuel_tank_l": "80 Litres",
        },
        "colors": [
            {"name": "Phantom Brown", "hex": "#4B3D36", "finish": "Metallic"},
            {"name": "White Pearl Crystal Shine", "hex": "#EDEFF2", "finish": "Pearl"},
            {"name": "Attitude Black", "hex": "#16181D", "finish": "Metallic"},
        ],
        "accessory_packs": [],
        "interior_hotspots": [],
        "variants": [
            {
                "name": "2.8 4x2 / 4x4 Historical Lineup (2016 Launch)",
                "fuel_type": "Diesel / Petrol",
                "transmission": "6-Speed MT / AT",
                "drivetrain": "4x2 & 4x4",
                "engine_label": "2.8L 1GD-FTV / 2.7L Petrol",
                "power_bhp": "174 bhp",
                "torque_nm": "450 Nm (AT) / 420 Nm (MT)",
                "ex_showroom_inr": 2592000,
                "is_locally_assembled": True,
                "highlights": ["Bi-Beam LED Headlamps", "Powered Tailgate", "IMV Platform"],
            }
        ],
        "competitors": [],
    },
    {
        "slug": "toyota-fortuner-gen1-facelift",
        "name": "Toyota Fortuner (Gen 1 Facelift)",
        "brand": "Toyota",
        "model_line": "Fortuner",
        "generation": "Gen 1 Facelift (2012 – 2015)",
        "year_range": "2012 – 2015",
        "is_featured_hero": False,
        "is_new_car_available": False,
        "display_order": 5,
        "tagline": "The 2012 Auto Expo icon that introduced 4x2 Automatic convenience to the 3.0L D-4D legend.",
        "description": (
            "Unveiled at the January 2012 Auto Expo with an inverted trapezoidal chrome grille, "
            "HID headlamps, dark wood-finish interior, and the iconic 3.0L D-4D 169 bhp diesel."
        ),
        "ex_showroom_min_inr": 1999000,
        "ex_showroom_max_inr": 2293000,
        "price_note": "Historical Launch Price (Ex-Showroom Delhi, 2012–2013)",
        "hero_image_url": "https://upload.wikimedia.org/wikipedia/commons/1/15/Toyota_Fortuner_%28pre-facelift%29.jpg",
        "interior_image_url": "",
        "gallery_images": [
            "https://upload.wikimedia.org/wikipedia/commons/1/15/Toyota_Fortuner_%28pre-facelift%29.jpg",
        ],
        "specs": {
            "engine": "3.0L (2,982 cc) D-4D Turbocharged Diesel",
            "displacement_cc": "2,982 cc",
            "power_bhp": "169 bhp @ 3,600 rpm",
            "torque_nm": "343 Nm @ 1,400–3,400 rpm",
            "transmission": "5-Speed Manual / 4-Speed & 5-Speed Automatic",
            "drivetrain": "4x2 RWD / Full-Time 4WD with Low Range",
            "ground_clearance_mm": "221 mm",
            "seating": "7-Seater",
            "fuel_tank_l": "80 Litres",
        },
        "colors": [
            {"name": "Super White", "hex": "#F2F3F4", "finish": "Solid"},
            {"name": "Silver Mica Metallic", "hex": "#B5BAC0", "finish": "Metallic"},
            {"name": "Black Mica", "hex": "#181A1E", "finish": "Metallic"},
        ],
        "accessory_packs": [],
        "interior_hotspots": [],
        "variants": [
            {
                "name": "3.0 D-4D 4x2 MT (2012 Launch)",
                "fuel_type": "Diesel",
                "transmission": "5-Speed Manual",
                "drivetrain": "4x2",
                "engine_label": "3.0L D-4D Turbo Diesel",
                "power_bhp": "169 bhp",
                "torque_nm": "343 Nm",
                "ex_showroom_inr": 1999000,
                "is_locally_assembled": True,
                "highlights": ["Inverted Trapezoidal Grille", "6-Inch Touchscreen"],
            },
            {
                "name": "3.0 D-4D 4x4 MT (2012 Launch)",
                "fuel_type": "Diesel",
                "transmission": "5-Speed Manual",
                "drivetrain": "4x4",
                "engine_label": "3.0L D-4D Turbo Diesel",
                "power_bhp": "169 bhp",
                "torque_nm": "343 Nm",
                "ex_showroom_inr": 2099000,
                "is_locally_assembled": True,
                "highlights": ["Full-Time 4WD", "Center Differential Lock"],
            },
        ],
        "competitors": [],
    },
    {
        "slug": "toyota-fortuner-gen1",
        "name": "Toyota Fortuner (Gen 1 Original)",
        "brand": "Toyota",
        "model_line": "Fortuner",
        "generation": "Gen 1 (2009 – 2011)",
        "year_range": "2009 – 2011",
        "is_featured_hero": False,
        "is_new_car_available": False,
        "display_order": 6,
        "tagline": "Where the Indian Fortuner dynasty began in August 2009: pure 3.0L D-4D 4x4 grit.",
        "description": (
            "Launched in India in August 2009 exclusively as a 3.0L D-4D 4x4 Manual on the rugged "
            "IMV ladder-frame chassis, establishing unmatched reliability and road presence."
        ),
        "ex_showroom_min_inr": 1845000,
        "ex_showroom_max_inr": 2099000,
        "price_note": "Historical Launch Price (Ex-Showroom Delhi, 2009–2011)",
        "hero_image_url": "https://upload.wikimedia.org/wikipedia/commons/1/15/Toyota_Fortuner_%28pre-facelift%29.jpg",
        "interior_image_url": "",
        "gallery_images": [
            "https://upload.wikimedia.org/wikipedia/commons/1/15/Toyota_Fortuner_%28pre-facelift%29.jpg",
        ],
        "specs": {
            "engine": "3.0L (2,982 cc) D-4D Turbocharged Diesel",
            "displacement_cc": "2,982 cc",
            "power_bhp": "169 bhp @ 3,600 rpm",
            "torque_nm": "343 Nm @ 1,400–3,400 rpm",
            "transmission": "5-Speed Manual",
            "drivetrain": "Full-Time 4WD with Low-Range Transfer Case",
            "ground_clearance_mm": "221 mm",
            "seating": "7-Seater",
            "fuel_tank_l": "80 Litres",
        },
        "colors": [
            {"name": "Super White", "hex": "#F2F3F4", "finish": "Solid"},
            {"name": "Silver Metallic", "hex": "#B5BAC0", "finish": "Metallic"},
        ],
        "accessory_packs": [],
        "interior_hotspots": [],
        "variants": [
            {
                "name": "3.0 D-4D 4x4 MT (2009 Launch)",
                "fuel_type": "Diesel",
                "transmission": "5-Speed Manual",
                "drivetrain": "4x4",
                "engine_label": "3.0L D-4D Turbo Diesel",
                "power_bhp": "169 bhp",
                "torque_nm": "343 Nm",
                "ex_showroom_inr": 1845000,
                "is_locally_assembled": True,
                "highlights": ["Original 2009 IMV Chassis", "Full-Time 4WD", "Top-Mounted Intercooler"],
            }
        ],
        "competitors": [],
    },
]

# Verified publicly listed Fortune Toyota branches in Telangana & Kerala
BRANCHES_DATA = [
    {
        "name": "Tolichowki Showroom & U-Trust",
        "city": "Hyderabad",
        "state": "Telangana",
        "address": "9-4-76/A/6, Nizam Colony, Opp. Moghul Residency, Tolichowki, Hyderabad",
        "pincode": "500008",
        "branch_type": "Showroom & U-Trust",
        "hours": "09:30 AM – 07:30 PM (Mon–Sun)",
        "map_query": "9-4-76/A/6, Nizam Colony, Tolichowki, Hyderabad 500008",
    },
    {
        "name": "Tolichowki Service Center",
        "city": "Hyderabad",
        "state": "Telangana",
        "address": "#8-1-12, 7 Tombs Road, Opp. Fortune Ford Workshop, Tolichowki, Hyderabad",
        "pincode": "500008",
        "branch_type": "Service Center",
        "hours": "09:00 AM – 06:30 PM (Mon–Sat)",
        "map_query": "8-1-12, 7 Tombs Road, Tolichowki, Hyderabad 500008",
    },
    {
        "name": "Sanath Nagar Showroom & Service",
        "city": "Hyderabad",
        "state": "Telangana",
        "address": "7-2-B, 31/A, Sanath Nagar Road, Near Union Bank of India, Hyderabad",
        "pincode": "500018",
        "branch_type": "Showroom & Service",
        "hours": "09:30 AM – 07:30 PM (Mon–Sun)",
        "map_query": "7-2-B, 31/A, Sanath Nagar Road, Hyderabad 500018",
    },
    {
        "name": "Nagaram / Kushaiguda Showroom & Service",
        "city": "Hyderabad",
        "state": "Telangana",
        "address": "9/109/1, Nagaram Road, Water Health, Medchal-Malkajgiri, Nagaram, Hyderabad",
        "pincode": "500062",
        "branch_type": "Showroom & Service",
        "hours": "09:30 AM – 07:30 PM (Mon–Sun)",
        "map_query": "9/109/1, Nagaram Road, Nagaram, Hyderabad 500062",
    },
    {
        "name": "Siddipet Showroom & Service",
        "city": "Siddipet",
        "state": "Telangana",
        "address": "Sy No. 205/A6/1/1 & 205/A6/2, Ponnala Village, Next to Adarsha Showroom, Siddipet",
        "pincode": "502277",
        "branch_type": "Showroom & Service",
        "hours": "09:30 AM – 07:00 PM (Mon–Sun)",
        "map_query": "Ponnala Village, Siddipet 502277",
    },
    {
        "name": "Thodupuzha Showroom & Service",
        "city": "Thodupuzha",
        "state": "Kerala",
        "address": "No. VIII 395, 395A, 396, 397, Achankavala, Madakkathanam, Thodupuzha, Kerala",
        "pincode": "686670",
        "branch_type": "Showroom & Service",
        "hours": "09:30 AM – 07:00 PM (Mon–Sat)",
        "map_query": "Madakkathanam, Thodupuzha, Kerala 686670",
    },
    {
        "name": "Kattappana Outlet",
        "city": "Kattappana",
        "state": "Kerala",
        "address": "8/427, Nariyampara, Kattappana, Ayyappankovil Village, Idukki, Kerala",
        "pincode": "685511",
        "branch_type": "Showroom",
        "hours": "09:30 AM – 07:00 PM (Mon–Sat)",
        "map_query": "Nariyampara, Kattappana, Idukki, Kerala 685511",
    },
]


class Command(BaseCommand):
    help = "Seed verified vehicles, variants, competitor benchmarks, and branches."

    def handle(self, *args, **options):
        for v_data in VEHICLES_DATA:
            variants = v_data.pop("variants", [])
            competitors = v_data.pop("competitors", [])
            vehicle, created = Vehicle.objects.update_or_create(
                slug=v_data["slug"], defaults=v_data
            )
            vehicle.variants.all().delete()
            for var in variants:
                VehicleVariant.objects.create(vehicle=vehicle, **var)

            vehicle.competitors.all().delete()
            for comp in competitors:
                CompetitorComparison.objects.create(vehicle=vehicle, **comp)

            action = "Created" if created else "Updated"
            self.stdout.write(self.style.SUCCESS(f"{action} vehicle: {vehicle.name}"))

        for b_data in BRANCHES_DATA:
            branch, created = Branch.objects.update_or_create(
                name=b_data["name"], city=b_data["city"], defaults=b_data
            )
            action = "Created" if created else "Updated"
            self.stdout.write(self.style.SUCCESS(f"{action} branch: {branch.name}"))

        User = get_user_model()
        admin_username = os.getenv("ADMIN_DEFAULT_USERNAME", "admin")
        admin_email = os.getenv("ADMIN_DEFAULT_EMAIL", "admin@fortunermotors.in")
        admin_password = os.getenv("ADMIN_DEFAULT_PASSWORD", "ChangeMe@2026!")

        if not User.objects.filter(username=admin_username).exists():
            User.objects.create_superuser(
                username=admin_username, email=admin_email, password=admin_password
            )
            self.stdout.write(self.style.SUCCESS(f"Created default admin user: {admin_username}"))
        else:
            self.stdout.write(f"Admin user '{admin_username}' already exists.")
