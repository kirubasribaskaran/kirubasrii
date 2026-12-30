export interface VehicleColor {
  name: string;
  hex: string;
  finish: string;
}

export interface AccessoryPack {
  name: string;
  summary: string;
}

export interface InteriorHotspot {
  id: string;
  title: string;
  subtitle: string;
  detail: string;
}

export interface VehicleVariant {
  id: number;
  vehicle: number;
  name: string;
  fuel_type: string;
  transmission: string;
  drivetrain: string;
  engine_label: string;
  power_bhp: string;
  torque_nm: string;
  ex_showroom_inr: number;
  is_locally_assembled: boolean;
  highlights: string[];
}

export interface CompetitorComparison {
  id: number;
  competitor_name: string;
  brand: string;
  price_range_inr: string;
  engine: string;
  power_bhp: string;
  torque_nm: string;
  drivetrain: string;
  ground_clearance_mm: string;
  verdict_summary: string;
}

export interface Vehicle {
  id: number;
  slug: string;
  name: string;
  brand: "Land Rover" | "Toyota";
  model_line: string;
  generation: string;
  year_range: string;
  is_featured_hero: boolean;
  is_new_car_available: boolean;
  display_order: number;
  tagline: string;
  description?: string;
  ex_showroom_min_inr: number;
  ex_showroom_max_inr: number;
  price_note: string;
  hero_image_url: string;
  interior_image_url?: string;
  gallery_images?: string[];
  specs: Record<string, string>;
  colors: VehicleColor[];
  accessory_packs?: AccessoryPack[];
  interior_hotspots?: InteriorHotspot[];
  variant_count?: number;
  variants?: VehicleVariant[];
  competitors?: CompetitorComparison[];
}

export interface Branch {
  id: number;
  name: string;
  city: string;
  state: string;
  address: string;
  pincode: string;
  branch_type: string;
  phone: string;
  email: string;
  hours: string;
  map_query: string;
  is_active: boolean;
}

export interface PreOwnedVehicle {
  id: number;
  title: string;
  brand: string;
  model_name: string;
  generation: string;
  year: number;
  mileage_km: number;
  fuel_type: string;
  transmission: string;
  drivetrain: string;
  color: string;
  registration_city: string;
  owners_count: number;
  price_inr: number;
  branch: number | null;
  branch_name: string | null;
  branch_city: string | null;
  image_url: string;
  inspection_score: string;
  warranty_months: number;
  is_available: boolean;
  created_at: string;
}

export interface Offer {
  id: number;
  title: string;
  subtitle: string;
  vehicle: number | null;
  vehicle_name: string | null;
  discount_summary: string;
  valid_until: string | null;
  terms: string;
  is_active: boolean;
  created_at: string;
}

export interface Booking {
  id: number;
  reference_code: string;
  booking_type: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  city: string;
  vehicle: number | null;
  vehicle_name: string | null;
  variant_name: string;
  branch: number | null;
  branch_name: string | null;
  preferred_date: string;
  preferred_time: string;
  configuration_json: Record<string, unknown>;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  notes: string;
  created_at: string;
}

export interface Enquiry {
  id: number;
  reference_code: string;
  enquiry_type: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  vehicle_interest: string;
  status: "new" | "in_progress" | "resolved";
  created_at: string;
}
