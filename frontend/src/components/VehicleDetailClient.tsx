"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, Check } from "lucide-react";
import { formatExactINR, formatINR } from "@/lib/api";
import type { Branch, Vehicle } from "@/types/showroom";
import { BookingModal } from "./BookingModal";
import { EMICalculator } from "./EMICalculator";
import { Showroom3DViewer } from "./Showroom3DViewer";

export function VehicleDetailClient({
  vehicle,
  branches,
}: {
  vehicle: Vehicle;
  branches: Branch[];
}) {
  const [selectedColor, setSelectedColor] = useState(
    vehicle.colors[0] || { name: "Santorini Black", hex: "#101216", finish: "Metallic" }
  );
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [bookingOpen, setBookingOpen] = useState(false);

  const variants = vehicle.variants || [];
  const activeVariant = variants[selectedVariantIdx];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      <Link href="/new-cars" className="btn-ghost text-xs">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to All Models
      </Link>

      <div className="grid gap-10 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-4">
          <Showroom3DViewer
            modelType={vehicle.brand === "Land Rover" ? "defender" : "fortuner"}
            paintHex={selectedColor.hex}
            paintName={selectedColor.name}
          />
          <div className="overflow-hidden rounded-2xl border border-white/10">
            <img
              src={vehicle.hero_image_url}
              alt={vehicle.name}
              className="h-72 w-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-acid">
              {vehicle.brand} · {vehicle.generation}
            </span>
            <h1 className="font-display text-3xl font-extrabold text-white mt-1">
              {vehicle.name}
            </h1>
            <p className="mt-2 text-sm text-white/70">{vehicle.description || vehicle.tagline}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-midnight/80 p-4">
            <p className="font-mono text-[10px] uppercase text-white/50">{vehicle.price_note}</p>
            <p className="font-display text-2xl font-extrabold text-acid mt-1">
              {activeVariant
                ? formatExactINR(activeVariant.ex_showroom_inr)
                : `${formatINR(vehicle.ex_showroom_min_inr)} – ${formatINR(vehicle.ex_showroom_max_inr)}`}
            </p>
          </div>

          {vehicle.colors.length > 0 && (
            <div>
              <p className="font-mono text-xs uppercase text-white/60 mb-2">
                Exterior Color: <span className="text-white">{selectedColor.name}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {vehicle.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`h-9 w-9 rounded-full border-2 flex items-center justify-center ${
                      c.name === selectedColor.name ? "border-acid scale-110" : "border-white/25"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  >
                    {c.name === selectedColor.name && <Check className="h-3.5 w-3.5 text-acid" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {variants.length > 0 && (
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase text-white/60">Variants</p>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {variants.map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    className={`w-full text-left rounded-xl border p-3 transition ${
                      idx === selectedVariantIdx
                        ? "border-acid bg-cobalt/15"
                        : "border-white/10 bg-midnight/60 hover:border-white/25"
                    }`}
                  >
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-xs font-semibold text-white">{v.name}</span>
                      <span className="font-mono text-xs font-bold text-acid">
                        {formatINR(v.ex_showroom_inr)}
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-white/55 mt-0.5">
                      {v.power_bhp} · {v.torque_nm} · {v.transmission}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setBookingOpen(true)}
            className="btn-acid w-full"
          >
            <Calendar className="h-4 w-4" /> Book Test Drive / Consultation
          </button>
        </div>
      </div>

      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold text-white mb-5">
          Technical Specifications
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(vehicle.specs || {}).map(([k, v]) => (
            <div key={k} className="rounded-xl border border-white/10 bg-midnight/70 p-4">
              <p className="font-mono text-[10px] uppercase text-white/50">
                {k.replace(/_/g, " ")}
              </p>
              <p className="mt-1 text-sm text-white font-medium">{v}</p>
            </div>
          ))}
        </div>
      </div>

      <EMICalculator
        defaultPriceInr={activeVariant?.ex_showroom_inr || vehicle.ex_showroom_min_inr}
        vehicleLabel={vehicle.name}
      />

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        bookingType="test_drive"
        vehicleId={vehicle.id}
        vehicleName={vehicle.name}
        variantName={activeVariant?.name}
        branches={branches}
        configuration={{ color: selectedColor.name }}
      />
    </div>
  );
}
