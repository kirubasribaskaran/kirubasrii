"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Search, ShieldCheck } from "lucide-react";
import { createEnquiry, formatINR, getPreOwnedVehicles } from "@/lib/api";
import type { PreOwnedVehicle } from "@/types/showroom";

export default function PreOwnedPage() {
  const [items, setItems] = useState<PreOwnedVehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("");
  const [submittedRef, setSubmittedRef] = useState("");
  const [alertForm, setAlertForm] = useState({
    name: "",
    email: "",
    phone: "",
    vehicle_interest: "Toyota Fortuner 4x4 AT",
    message: "",
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params: Record<string, string> = {};
        if (query.trim()) params.search = query.trim();
        if (brand) params.brand = brand;
        const data = await getPreOwnedVehicles(params);
        setItems(data);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [query, brand]);

  const handleAlertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createEnquiry({
      enquiry_type: "pre_owned",
      name: alertForm.name,
      email: alertForm.email,
      phone: alertForm.phone,
      subject: `Pre-Owned Sourcing Request: ${alertForm.vehicle_interest}`,
      message: alertForm.message || "Please notify me when a verified unit arrives.",
      vehicle_interest: alertForm.vehicle_interest,
    });
    setSubmittedRef(res.reference_code);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-acid">
          200-Point Certified Inventory
        </p>
        <h1 className="font-display text-4xl font-extrabold text-white mt-1">
          Pre-Owned Luxury SUVs
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-white/70">
          Every pre-owned vehicle listed here is admin-verified with genuine mileage,
          service history, and warranty coverage. Zero fabricated stock.
        </p>
      </div>

      <div className="glass-panel rounded-3xl p-5 flex flex-wrap gap-3 items-center justify-between">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/45" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pre-owned by model, city, generation..."
            className="w-full rounded-full border border-white/15 bg-midnight pl-11 pr-4 py-2.5 text-sm text-white focus:border-cobalt focus:outline-none"
          />
        </div>
        <div className="flex gap-2">
          {["", "Land Rover", "Toyota"].map((b) => (
            <button
              key={b || "all"}
              type="button"
              onClick={() => setBrand(b)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                brand === b ? "bg-cobalt text-white" : "bg-white/5 text-white/75"
              }`}
            >
              {b || "All Brands"}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="glass-panel rounded-3xl p-12 text-center text-white/60">
          Checking live certified inventory...
        </div>
      ) : items.length === 0 ? (
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-6 glass-panel rounded-3xl p-8 space-y-4">
            <ShieldCheck className="h-10 w-10 text-acid" />
            <h2 className="font-display text-2xl font-bold text-white">
              No Pre-Owned Units Currently Listed
            </h2>
            <p className="text-sm leading-relaxed text-white/70">
              In accordance with Fortuner Motors&apos; strict transparency policy, we do not
              display placeholder or invented pre-owned listings. Authorized administrators
              publish units directly from the Admin Dashboard once 200-point inspection is
              complete.
            </p>
          </div>

          <div className="lg:col-span-6 glass-panel rounded-3xl p-8">
            {submittedRef ? (
              <div className="text-center py-6 space-y-3">
                <CheckCircle2 className="mx-auto h-10 w-10 text-acid" />
                <h3 className="font-display text-xl font-bold text-white">
                  Sourcing Request Logged
                </h3>
                <p className="font-mono text-xs text-acid">Ref: {submittedRef}</p>
              </div>
            ) : (
              <form onSubmit={handleAlertSubmit} className="space-y-3">
                <h3 className="font-display text-xl font-bold text-white">
                  Request Priority Sourcing Alert
                </h3>
                <input
                  required
                  placeholder="Your Name"
                  value={alertForm.name}
                  onChange={(e) => setAlertForm({ ...alertForm, name: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-midnight px-3.5 py-2.5 text-sm text-white"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    type="email"
                    placeholder="Email"
                    value={alertForm.email}
                    onChange={(e) => setAlertForm({ ...alertForm, email: e.target.value })}
                    className="rounded-xl border border-white/15 bg-midnight px-3.5 py-2.5 text-sm text-white"
                  />
                  <input
                    required
                    placeholder="Phone"
                    value={alertForm.phone}
                    onChange={(e) => setAlertForm({ ...alertForm, phone: e.target.value })}
                    className="rounded-xl border border-white/15 bg-midnight px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <input
                  placeholder="Desired Model / Year"
                  value={alertForm.vehicle_interest}
                  onChange={(e) =>
                    setAlertForm({ ...alertForm, vehicle_interest: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/15 bg-midnight px-3.5 py-2.5 text-sm text-white"
                />
                <textarea
                  rows={2}
                  placeholder="Preferred city, budget, or transmission..."
                  value={alertForm.message}
                  onChange={(e) => setAlertForm({ ...alertForm, message: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-midnight px-3.5 py-2.5 text-sm text-white"
                />
                <button type="submit" className="btn-acid w-full">
                  Notify Me on Arrival
                </button>
              </form>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((po) => (
            <div key={po.id} className="glass-panel rounded-3xl overflow-hidden">
              {po.image_url && (
                <img
                  src={po.image_url}
                  alt={po.title}
                  className="h-48 w-full object-cover"
                />
              )}
              <div className="p-5 space-y-2">
                <span className="font-mono text-[10px] uppercase text-acid">
                  {po.year} · {po.inspection_score}
                </span>
                <h3 className="font-display text-lg font-bold text-white">{po.title}</h3>
                <p className="text-xs text-white/60">
                  {po.mileage_km.toLocaleString("en-IN")} km · {po.fuel_type} · {po.transmission} ·{" "}
                  {po.registration_city}
                </p>
                <p className="font-display text-xl font-bold text-acid pt-2">
                  {formatINR(po.price_inr)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
