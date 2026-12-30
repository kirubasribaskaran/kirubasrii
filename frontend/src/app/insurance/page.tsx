"use client";

import { useState } from "react";
import { CheckCircle2, Shield } from "lucide-react";
import { createEnquiry } from "@/lib/api";

const COVERAGES = [
  "Zero Depreciation (Bumper-to-Bumper)",
  "Return to Invoice (RTI) Cover",
  "Engine & Hydrostatic Water-Lock Protection",
  "Consumables, Tyre & Alloy Rim Cover",
  "24x7 Pan-India Flatbed Roadside Assistance",
  "Cashless Claims Across Authorized Workshops",
];

export default function InsurancePage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    vehicle_interest: "Land Rover Defender 110",
    message: "",
  });
  const [refCode, setRefCode] = useState("");

  const submitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createEnquiry({
      enquiry_type: "insurance",
      name: form.name,
      email: form.email,
      phone: form.phone,
      subject: `Insurance Quote: ${form.vehicle_interest}`,
      message: form.message || "Requesting comprehensive zero-dep insurance quote.",
      vehicle_interest: form.vehicle_interest,
    });
    setRefCode(res.reference_code);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12 items-start">
      <div className="lg:col-span-6 space-y-6">
        <p className="font-mono text-xs uppercase tracking-widest text-acid">
          Comprehensive Motor Protection
        </p>
        <h1 className="font-display text-4xl font-extrabold text-white">
          Luxury SUV Insurance &amp; Renewals
        </h1>
        <p className="text-sm text-white/70 leading-relaxed">
          Protect high-value aluminum monocoque and 4x4 drivetrains with cashless
          authorized-dealer claims and bespoke add-on riders.
        </p>
        <div className="grid gap-3">
          {COVERAGES.map((c) => (
            <div
              key={c}
              className="glass-panel rounded-2xl p-4 flex items-center gap-3 text-sm text-white"
            >
              <Shield className="h-4 w-4 text-acid shrink-0" />
              {c}
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-6 glass-panel rounded-3xl p-8">
        {refCode ? (
          <div className="text-center py-8 space-y-3">
            <CheckCircle2 className="mx-auto h-12 w-12 text-acid" />
            <h2 className="font-display text-2xl font-bold text-white">
              Insurance Quote Requested
            </h2>
            <p className="font-mono text-xs text-acid">Reference: {refCode}</p>
          </div>
        ) : (
          <form onSubmit={submitQuote} className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-white">
              Request Insurance Quote
            </h2>
            <input
              required
              placeholder="Full Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-midnight px-4 py-3 text-sm text-white"
            />
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                required
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="rounded-xl border border-white/15 bg-midnight px-4 py-3 text-sm text-white"
              />
              <input
                required
                placeholder="Phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="rounded-xl border border-white/15 bg-midnight px-4 py-3 text-sm text-white"
              />
            </div>
            <input
              placeholder="Vehicle Model & Year (e.g., 2024 Defender 110)"
              value={form.vehicle_interest}
              onChange={(e) => setForm({ ...form, vehicle_interest: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-midnight px-4 py-3 text-sm text-white"
            />
            <textarea
              rows={3}
              placeholder="Registration city, current NCB %, or renewal date..."
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-midnight px-4 py-3 text-sm text-white"
            />
            <button type="submit" className="btn-acid w-full">
              Get Tailored Quote
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
