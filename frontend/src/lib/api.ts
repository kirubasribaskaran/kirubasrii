import type { Branch, Offer, PreOwnedVehicle, Vehicle } from "@/types/showroom";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export function formatINR(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} Lakh`;
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatExactINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function extractErrorMessage(data: unknown, fallback: string): string {
  if (!data) return fallback;
  if (typeof data === "string") return data || fallback;
  if (Array.isArray(data)) {
    return data.map((item) => extractErrorMessage(item, "")).filter(Boolean).join(" ") || fallback;
  }
  if (typeof data === "object") {
    const messages = Object.entries(data as Record<string, unknown>).map(([field, value]) => {
      const text = extractErrorMessage(value, "");
      if (!text) return "";
      return field === "detail" || field === "non_field_errors" ? text : `${field}: ${text}`;
    });
    return messages.filter(Boolean).join(" ") || fallback;
  }
  return String(data);
}

async function fetchJSON<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  const externalSignal = init?.signal;
  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener("abort", onExternalAbort);

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
      cache: "no-store",
      signal: controller.signal,
    });
    if (!res.ok) {
      const errText = await res.text();
      let message = errText || `API error ${res.status}`;
      try {
        message = extractErrorMessage(JSON.parse(errText), message);
      } catch {
        // Non-JSON error body, keep raw text.
      }
      throw new Error(message);
    }
    return res.json() as Promise<T>;
  } finally {
    clearTimeout(timeout);
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }
}

export async function getVehicles(params?: Record<string, string>): Promise<Vehicle[]> {
  const query = params ? `?${new URLSearchParams(params).toString()}` : "";
  const data = await fetchJSON<{ results: Vehicle[] }>(`/vehicles/${query}`);
  return data.results || [];
}

export async function getVehicleBySlug(slug: string): Promise<Vehicle> {
  return fetchJSON<Vehicle>(`/vehicles/${slug}/`);
}

export async function compareVehicles(slugs: string[]): Promise<Vehicle[]> {
  const query = slugs.length ? `?slugs=${encodeURIComponent(slugs.join(","))}` : "";
  const data = await fetchJSON<{ vehicles: Vehicle[] }>(`/vehicles/compare/${query}`);
  return data.vehicles || [];
}

export async function getBranches(params?: Record<string, string>): Promise<Branch[]> {
  const query = params ? `?${new URLSearchParams(params).toString()}` : "";
  const data = await fetchJSON<{ results: Branch[] }>(`/branches/${query}`);
  return data.results || [];
}

export async function getPreOwnedVehicles(
  params?: Record<string, string>
): Promise<PreOwnedVehicle[]> {
  const query = params ? `?${new URLSearchParams(params).toString()}` : "";
  const data = await fetchJSON<{ results: PreOwnedVehicle[] }>(`/pre-owned/${query}`);
  return data.results || [];
}

export async function getActiveOffers(): Promise<Offer[]> {
  const data = await fetchJSON<{ results: Offer[] }>("/offers/");
  return data.results || [];
}

export async function createBooking(payload: Record<string, unknown>) {
  return fetchJSON<{ reference_code: string; status: string }>("/bookings/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function createEnquiry(payload: Record<string, unknown>) {
  return fetchJSON<{ reference_code: string; status: string }>("/enquiries/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function calculateEMI(payload: {
  vehicle_price_inr: number;
  down_payment_inr: number;
  annual_interest_rate: number;
  tenure_months: number;
}) {
  return fetchJSON<{
    principal_inr: number;
    monthly_emi_inr: number;
    total_interest_inr: number;
    total_payable_inr: number;
    tenure_months: number;
    annual_interest_rate: number;
  }>("/emi-calculate/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  is_staff: boolean;
  is_superuser: boolean;
}

export async function registerUser(payload: {
  username: string;
  email: string;
  password: string;
}) {
  return fetchJSON<AuthUser>("/auth/register/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function loginUser(
  username: string,
  password: string
): Promise<AuthTokens> {
  return fetchJSON<AuthTokens>("/auth/token/", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export async function getCurrentUser(accessToken: string): Promise<AuthUser> {
  return fetchJSON<AuthUser>("/auth/me/", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}
