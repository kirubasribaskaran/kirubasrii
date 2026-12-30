"use client";

import { useState } from "react";
import { Calendar, CheckCircle2, Wrench } from "lucide-react";
import { BookingModal } from "@/components/BookingModal";
import { FALLBACK_BRANCHES } from "@/lib/fallback-data";

const SERVICE_PILLARS = [
  {
    title: "Periodic & Express Maintenance",
    desc: "Manufacturer-grade synthetic oil, filter, brake, and fluid diagnostics tailored for 2.8L 1GD-FTV, 3.0L D-4D, and Ingenium / V8 powertrains.",
  },
  {
    title: "4x4 & Air Suspension Calibration",
    desc: "Terrain Response 2 diagnostics, transfer-case servicing, differential fluid replacement, and wheel alignment.",
  },
  {
    title: "200-Point Pre-Owned Certification",
    desc: "Comprehensive chassis, ECU, paint-thickness, and road-test inspection for Fortuner & Defender vehicles.",
  },
  {
    title: "Bodyshop & Paint Restoration",
    desc: "Precision aluminum and ladder-frame structural repair with dust-free OEM paint booths.",
  },
];

export default function ServicesPage() {
  const [bookingOpen, setBookingOpen] = useState(false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-acid">
            Authorized Workshop Care
          </p>
          <h1 className="font-display text-4xl font-extrabold text-white mt-1">
            Precision Service &amp; Maintenance
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-white/70">
            Dedicated bays in Tolichowki, Sanath Nagar, Nagaram, Siddipet, and
            Thodupuzha equipped for heavy-duty SUVs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setBookingOpen(true)}
          className="btn-acid"
        >
          <Calendar className="h-4 w-4" /> Schedule Service Bay
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {SERVICE_PILLARS.map((s) => (
          <div key={s.title} className="glass-panel rounded-3xl p-7 space-y-3">
            <Wrench className="h-7 w-7 text-cobalt" />
            <h2 className="font-display text-xl font-bold text-white">{s.title}</h2>
            <p className="text-sm text-white/70 leading-relaxed">{s.desc}</p>
            <div className="flex items-center gap-2 text-xs font-mono text-acid pt-1">
              <CheckCircle2 className="h-3.5 w-3.5" /> Genuine OEM Parts &amp; Warranty
            </div>
          </div>
        ))}
      </div>

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        bookingType="service"
        vehicleName="Service & Maintenance Appointment"
        branches={FALLBACK_BRANCHES}
      />
    </div>
  );
}
