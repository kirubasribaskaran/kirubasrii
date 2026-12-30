"use client";

import { useState } from "react";
import { Landmark } from "lucide-react";
import { BookingModal } from "@/components/BookingModal";
import { EMICalculator } from "@/components/EMICalculator";
import { FALLBACK_BRANCHES } from "@/lib/fallback-data";

export default function FinancePage() {
  const [bookingOpen, setBookingOpen] = useState(false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-acid">
            Bespoke Auto Lending
          </p>
          <h1 className="font-display text-4xl font-extrabold text-white mt-1">
            Finance &amp; Corporate Leasing
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-white/70">
            Tailored retail auto loans, balloon EMI structures, and corporate tax-efficient
            leasing for Land Rover Defender and Toyota Fortuner acquisitions.
          </p>
        </div>
        <button type="button" onClick={() => setBookingOpen(true)} className="btn-acid">
          <Landmark className="h-4 w-4" /> Book Finance Consultation
        </button>
      </div>

      <EMICalculator defaultPriceInr={9900000} vehicleLabel="Land Rover Defender / Toyota Fortuner" />

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        bookingType="finance_consult"
        vehicleName="Finance & Corporate Lease Advisory"
        branches={FALLBACK_BRANCHES}
      />
    </div>
  );
}
