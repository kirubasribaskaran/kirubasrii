"use client";

import { useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { createBooking } from "@/lib/api";
import type { Branch } from "@/types/showroom";

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  bookingType?: "test_drive" | "service" | "virtual_tour" | "finance_consult" | "insurance_quote";
  vehicleId?: number;
  vehicleName?: string;
  variantName?: string;
  branches?: Branch[];
  configuration?: Record<string, unknown>;
}

export function BookingModal({
  open,
  onClose,
  bookingType = "test_drive",
  vehicleId,
  vehicleName = "Land Rover Defender",
  variantName = "",
  branches = [],
  configuration = {},
}: BookingModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Hyderabad");
  const [branchId, setBranchId] = useState<string>("");
  const [preferredDate, setPreferredDate] = useState(
    new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0]
  );
  const [preferredTime, setPreferredTime] = useState("11:00 AM");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [refCode, setRefCode] = useState("");

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await createBooking({
        booking_type: bookingType,
        customer_name: name,
        customer_email: email,
        customer_phone: phone,
        city,
        vehicle: vehicleId ?? null,
        variant_name: variantName,
        branch: branchId ? Number(branchId) : null,
        preferred_date: preferredDate,
        preferred_time: preferredTime,
        configuration_json: configuration,
        notes,
      });
      setRefCode(res.reference_code);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit booking.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="glass-panel relative w-full max-w-lg rounded-3xl p-6 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full border border-white/15 p-1.5 text-white/70 hover:border-acid hover:text-acid"
          aria-label="Close booking dialog"
        >
          <X className="h-4 w-4" />
        </button>

        {refCode ? (
          <div className="py-6 text-center space-y-4">
            <CheckCircle2 className="mx-auto h-12 w-12 text-acid" />
            <h3 className="font-display text-2xl font-bold text-white">
              Reservation Confirmed
            </h3>
            <p className="text-sm text-white/70">
              Your request for <span className="text-white font-semibold">{vehicleName}</span> has
              been logged with our concierge team.
            </p>
            <div className="inline-block rounded-xl border border-cobalt bg-cobalt/20 px-4 py-2 font-mono text-sm text-acid">
              Reference: {refCode}
            </div>
            <div>
              <button type="button" onClick={onClose} className="btn-acid mt-2">
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-acid">
                Concierge Reservation
              </p>
              <h3 className="font-display text-2xl font-bold text-white">
                {vehicleName}
              </h3>
              {variantName && (
                <p className="text-xs text-white/60">Selected Trim: {variantName}</p>
              )}
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
                {error}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-xl border border-white/15 bg-midnight px-3.5 py-2.5 text-sm text-white focus:border-cobalt focus:outline-none"
              />
              <input
                required
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-xl border border-white/15 bg-midnight px-3.5 py-2.5 text-sm text-white focus:border-cobalt focus:outline-none"
              />
              <input
                required
                placeholder="Phone (+91...)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="rounded-xl border border-white/15 bg-midnight px-3.5 py-2.5 text-sm text-white focus:border-cobalt focus:outline-none"
              />
              <input
                required
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="rounded-xl border border-white/15 bg-midnight px-3.5 py-2.5 text-sm text-white focus:border-cobalt focus:outline-none"
              />
              <input
                required
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="rounded-xl border border-white/15 bg-midnight px-3.5 py-2.5 text-sm text-white focus:border-cobalt focus:outline-none"
              />
              <select
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                className="rounded-xl border border-white/15 bg-midnight px-3.5 py-2.5 text-sm text-white focus:border-cobalt focus:outline-none"
              >
                <option>10:30 AM</option>
                <option>11:00 AM</option>
                <option>02:30 PM</option>
                <option>04:30 PM</option>
              </select>
            </div>

            {branches.length > 0 && (
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-midnight px-3.5 py-2.5 text-sm text-white focus:border-cobalt focus:outline-none"
              >
                <option value="">Select Preferred Branch (Optional)</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} — {b.city}, {b.state}
                  </option>
                ))}
              </select>
            )}

            <textarea
              rows={2}
              placeholder="Additional preferences or notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-midnight px-3.5 py-2.5 text-sm text-white focus:border-cobalt focus:outline-none"
            />

            <button type="submit" disabled={submitting} className="btn-acid w-full">
              {submitting ? "Submitting..." : "Confirm Reservation"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
