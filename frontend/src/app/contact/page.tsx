"use client";

import { useState } from "react";
import { CheckCircle2, MapPin, Send } from "lucide-react";
import { createEnquiry } from "@/lib/api";
import { FALLBACK_BRANCHES } from "@/lib/fallback-data";

export default function ContactPage() {
  const [form, setForm] = useState({
    enquiry_type: "sales",
    name: "",
    email: "",
    phone: "",
    subject: "",
    vehicle_interest: "",
    message: "",
  });
  const [refCode, setRefCode] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await createEnquiry(form);
      setRefCode(res.reference_code);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit enquiry.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12 items-start">
      <div className="lg:col-span-5 space-y-6">
        <p className="font-mono text-xs uppercase tracking-widest text-acid">
          Direct Concierge
        </p>
        <h1 className="font-display text-4xl font-extrabold text-white">
          Contact Fortuner Motors
        </h1>
        <p className="text-sm text-white/70 leading-relaxed">
          Connect with our showroom specialists for Defender &amp; Fortuner allocations,
          fleet enquiries, or service scheduling.
        </p>

        <div className="space-y-3">
          {FALLBACK_BRANCHES.slice(0, 4).map((b) => (
            <div key={b.id} className="glass-panel rounded-2xl p-4 text-xs space-y-1">
              <p className="font-semibold text-white flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-acid" />
                {b.name}
              </p>
              <p className="text-white/60 pl-5">{b.address}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-7 glass-panel rounded-3xl p-8">
        {refCode ? (
          <div className="text-center py-10 space-y-3">
            <CheckCircle2 className="mx-auto h-12 w-12 text-acid" />
            <h2 className="font-display text-2xl font-bold text-white">
              Enquiry Received
            </h2>
            <p className="font-mono text-xs text-acid">Reference: {refCode}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-white">Send an Enquiry</h2>
            {error && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
                {error}
              </div>
            )}
            <div className="grid sm:grid-cols-2 gap-3">
              <select
                value={form.enquiry_type}
                onChange={(e) => setForm({ ...form, enquiry_type: e.target.value })}
                className="rounded-xl border border-white/15 bg-midnight px-4 py-3 text-sm text-white"
              >
                <option value="sales">New Car Sales</option>
                <option value="pre_owned">Pre-Owned</option>
                <option value="finance">Finance</option>
                <option value="insurance">Insurance</option>
                <option value="service">Service</option>
                <option value="general">General</option>
              </select>
              <input
                placeholder="Vehicle of Interest"
                value={form.vehicle_interest}
                onChange={(e) => setForm({ ...form, vehicle_interest: e.target.value })}
                className="rounded-xl border border-white/15 bg-midnight px-4 py-3 text-sm text-white"
              />
              <input
                required
                placeholder="Your Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="rounded-xl border border-white/15 bg-midnight px-4 py-3 text-sm text-white"
              />
              <input
                required
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="rounded-xl border border-white/15 bg-midnight px-4 py-3 text-sm text-white"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                required
                placeholder="Phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="rounded-xl border border-white/15 bg-midnight px-4 py-3 text-sm text-white"
              />
              <input
                required
                placeholder="Subject"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="rounded-xl border border-white/15 bg-midnight px-4 py-3 text-sm text-white"
              />
            </div>
            <textarea
              required
              rows={4}
              placeholder="How can our showroom concierge assist you?"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-midnight px-4 py-3 text-sm text-white"
            />
            <button type="submit" className="btn-acid w-full">
              <Send className="h-4 w-4" /> Submit Enquiry
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
