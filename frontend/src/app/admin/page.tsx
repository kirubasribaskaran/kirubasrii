"use client";

import { useState } from "react";
import { LogOut, Plus, ShieldCheck } from "lucide-react";
import { API_BASE_URL, formatINR } from "@/lib/api";
import type { Booking, Enquiry, Offer, PreOwnedVehicle } from "@/types/showroom";

interface OverviewMetrics {
  vehicles: number;
  variants: number;
  pre_owned_available: number;
  branches_active: number;
  offers_active: number;
  bookings_total: number;
  enquiries_total: number;
}

export default function AdminDashboardPage() {
  const [token, setToken] = useState<string>("");
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [metrics, setMetrics] = useState<OverviewMetrics | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [preOwned, setPreOwned] = useState<PreOwnedVehicle[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);

  const [newOffer, setNewOffer] = useState({ title: "", discount_summary: "", terms: "" });
  const [newPreOwned, setNewPreOwned] = useState({
    title: "",
    brand: "Toyota",
    model_name: "Fortuner",
    year: 2023,
    mileage_km: 15000,
    fuel_type: "Diesel",
    transmission: "Automatic",
    drivetrain: "4x4",
    color: "Attitude Black",
    registration_city: "Hyderabad",
    price_inr: 4200000,
  });

  const authFetch = async (path: string, access: string, init?: RequestInit) => {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${access}`,
        ...(init?.headers || {}),
      },
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  };

  const loadDashboard = async (access: string) => {
    const [ov, bk, enq, po, of] = await Promise.all([
      authFetch("/admin/overview/", access),
      authFetch("/admin/bookings/", access),
      authFetch("/admin/enquiries/", access),
      authFetch("/admin/pre-owned/", access),
      authFetch("/admin/offers/", access),
    ]);
    setMetrics(ov.metrics);
    setBookings(bk.results || bk);
    setEnquiries(enq.results || enq);
    setPreOwned(po.results || po);
    setOffers(of.results || of);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/auth/token/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) throw new Error("Invalid admin credentials.");
      const data = await res.json();
      setToken(data.access);
      await loadDashboard(data.access);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    }
  };

  const updateBookingStatus = async (id: number, status: string) => {
    await authFetch(`/admin/bookings/${id}/`, token, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    await loadDashboard(token);
  };

  const createOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    await authFetch("/admin/offers/", token, {
      method: "POST",
      body: JSON.stringify({ ...newOffer, is_active: true }),
    });
    setNewOffer({ title: "", discount_summary: "", terms: "" });
    await loadDashboard(token);
  };

  const createPreOwned = async (e: React.FormEvent) => {
    e.preventDefault();
    await authFetch("/admin/pre-owned/", token, {
      method: "POST",
      body: JSON.stringify({ ...newPreOwned, is_available: true }),
    });
    setNewPreOwned({ ...newPreOwned, title: "" });
    await loadDashboard(token);
  };

  if (!token) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <div className="glass-panel rounded-3xl p-8 space-y-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 text-acid" />
            <div>
              <h1 className="font-display text-2xl font-bold text-white">
                Admin Console
              </h1>
              <p className="text-xs text-white/60">JWT-Protected Dealership Operations</p>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              required
              placeholder="Admin Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-midnight px-4 py-3 text-sm text-white"
            />
            <input
              required
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-midnight px-4 py-3 text-sm text-white"
            />
            <button type="submit" className="btn-acid w-full">
              Sign In to Admin Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-acid">
            Fortuner Motors Operations
          </p>
          <h1 className="font-display text-3xl font-extrabold text-white">
            Admin Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setToken("");
            setMetrics(null);
          }}
          className="btn-ghost text-xs"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>

      {metrics && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {[
            ["Models", metrics.vehicles],
            ["Variants", metrics.variants],
            ["Branches", metrics.branches_active],
            ["Pre-Owned", metrics.pre_owned_available],
            ["Active Offers", metrics.offers_active],
            ["Bookings", metrics.bookings_total],
            ["Enquiries", metrics.enquiries_total],
          ].map(([label, val]) => (
            <div key={String(label)} className="glass-panel rounded-2xl p-4">
              <p className="font-mono text-[10px] uppercase text-white/50">{label}</p>
              <p className="font-display text-2xl font-extrabold text-acid mt-1">{val}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Publish Verified Offer */}
        <form onSubmit={createOffer} className="glass-panel rounded-3xl p-6 space-y-3">
          <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
            <Plus className="h-4 w-4 text-acid" /> Publish Verified Offer
          </h2>
          <input
            required
            placeholder="Offer Title"
            value={newOffer.title}
            onChange={(e) => setNewOffer({ ...newOffer, title: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-midnight px-3.5 py-2.5 text-sm text-white"
          />
          <input
            required
            placeholder="Benefit / Discount Summary"
            value={newOffer.discount_summary}
            onChange={(e) => setNewOffer({ ...newOffer, discount_summary: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-midnight px-3.5 py-2.5 text-sm text-white"
          />
          <button type="submit" className="btn-cobalt text-xs">
            Publish Offer ({offers.length} active)
          </button>
        </form>

        {/* Publish Certified Pre-Owned */}
        <form onSubmit={createPreOwned} className="glass-panel rounded-3xl p-6 space-y-3">
          <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
            <Plus className="h-4 w-4 text-acid" /> Add Certified Pre-Owned Unit
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              placeholder="Listing Title (e.g., Toyota Fortuner 2.8 4x4 AT)"
              value={newPreOwned.title}
              onChange={(e) => setNewPreOwned({ ...newPreOwned, title: e.target.value })}
              className="col-span-2 rounded-xl border border-white/15 bg-midnight px-3.5 py-2.5 text-sm text-white"
            />
            <input
              type="number"
              placeholder="Year"
              value={newPreOwned.year}
              onChange={(e) => setNewPreOwned({ ...newPreOwned, year: Number(e.target.value) })}
              className="rounded-xl border border-white/15 bg-midnight px-3.5 py-2.5 text-sm text-white"
            />
            <input
              type="number"
              placeholder="Price (INR)"
              value={newPreOwned.price_inr}
              onChange={(e) =>
                setNewPreOwned({ ...newPreOwned, price_inr: Number(e.target.value) })
              }
              className="rounded-xl border border-white/15 bg-midnight px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <button type="submit" className="btn-acid text-xs">
            Publish Pre-Owned ({preOwned.length} listed)
          </button>
        </form>
      </div>

      {/* Bookings Table */}
      <div className="glass-panel rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-white">Customer Bookings</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 font-mono text-white/50 uppercase">
              <tr>
                <th className="p-3">Ref</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Type</th>
                <th className="p-3">Date</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="p-3 font-mono text-acid">{b.reference_code}</td>
                  <td className="p-3 text-white">{b.customer_name} ({b.city})</td>
                  <td className="p-3 text-white/75">{b.booking_type}</td>
                  <td className="p-3 text-white/75">{b.preferred_date}</td>
                  <td className="p-3">
                    <select
                      value={b.status}
                      onChange={(e) => updateBookingStatus(b.id, e.target.value)}
                      className="rounded-lg border border-white/15 bg-midnight px-2 py-1 text-white"
                    >
                      <option value="pending">pending</option>
                      <option value="confirmed">confirmed</option>
                      <option value="completed">completed</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-white/50">
                    No bookings recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Enquiries Table */}
      <div className="glass-panel rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-white">Customer Enquiries</h2>
        <div className="space-y-2 text-xs">
          {enquiries.map((e) => (
            <div
              key={e.id}
              className="rounded-xl border border-white/10 bg-midnight/60 p-4 flex flex-wrap justify-between gap-2"
            >
              <div>
                <span className="font-mono text-acid mr-2">{e.reference_code}</span>
                <strong className="text-white">{e.subject}</strong> — {e.name} ({e.phone})
              </div>
              <span className="font-mono uppercase text-cobalt">{e.status}</span>
            </div>
          ))}
          {enquiries.length === 0 && (
            <p className="text-white/50">No enquiries recorded yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
