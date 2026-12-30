"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Calendar,
  Check,
  Compass,
  Gauge,
  Layers,
  Shield,
  Sparkles,
} from "lucide-react";
import { formatExactINR, formatINR } from "@/lib/api";
import type { Branch, Offer, Vehicle } from "@/types/showroom";
import { BookingModal } from "./BookingModal";
import { EMICalculator } from "./EMICalculator";
import { Showroom3DViewer } from "./Showroom3DViewer";

interface DefenderHomepageExperienceProps {
  defender: Vehicle;
  fortuners: Vehicle[];
  branches: Branch[];
  offers: Offer[];
}

export function DefenderHomepageExperience({
  defender,
  fortuners,
  branches,
  offers,
}: DefenderHomepageExperienceProps) {
  const [selectedColor, setSelectedColor] = useState(
    defender.colors[0] || { name: "Santorini Black", hex: "#101216", finish: "Metallic" }
  );
  const [selectedPack, setSelectedPack] = useState<string>("Standard");
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [viewMode, setViewMode] = useState<"3d" | "photo">("3d");
  const [activeHotspotIdx, setActiveHotspotIdx] = useState(0);
  const [bookingOpen, setBookingOpen] = useState(false);

  const variants = defender.variants || [];
  const activeVariant = variants[selectedVariantIdx] || variants[0];
  const hotspots = defender.interior_hotspots || [];
  const activeHotspot = hotspots[activeHotspotIdx];
  const competitors = defender.competitors || [];

  return (
    <div className="cobalt-grid-bg">
      {/* HERO: LAND ROVER DEFENDER 3D/360° STUDIO */}
      <section className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-cobalt/60 bg-cobalt/15 px-3.5 py-1.5 font-mono text-xs uppercase tracking-widest text-acid">
              <Sparkles className="h-3.5 w-3.5" />
              Flagship Spotlight · Land Rover Defender L663
            </div>

            <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
              UNSTOPPABLE{" "}
              <span className="bg-gradient-to-r from-cobalt via-blue-400 to-acid bg-clip-text text-transparent">
                ARCHITECTURAL
              </span>{" "}
              PRESENCE.
            </h1>

            <p className="text-base leading-relaxed text-white/75">
              {defender.description}
            </p>

            <div className="grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-obsidian/80 p-4">
              <div>
                <p className="font-mono text-[10px] uppercase text-white/50">Ex-Showroom</p>
                <p className="font-display text-lg font-bold text-acid">
                  {formatINR(defender.ex_showroom_min_inr)}+
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase text-white/50">Clearance</p>
                <p className="font-display text-lg font-bold text-white">293 mm</p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase text-white/50">Wading</p>
                <p className="font-display text-lg font-bold text-white">900 mm</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setBookingOpen(true)}
                className="btn-acid"
              >
                <Calendar className="h-4 w-4" />
                Book Defender Test Drive
              </button>
              <Link href="/new-cars/land-rover-defender" className="btn-cobalt">
                Full Specifications <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex rounded-full border border-white/15 bg-obsidian p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("3d")}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    viewMode === "3d" ? "bg-cobalt text-white" : "text-white/65 hover:text-white"
                  }`}
                >
                  Interactive 3D / 360°
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("photo")}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    viewMode === "photo" ? "bg-cobalt text-white" : "text-white/65 hover:text-white"
                  }`}
                >
                  Genuine Photography
                </button>
              </div>
              <span className="font-mono text-xs text-white/50">
                {activeVariant?.name || "110 2.0L Petrol X-Dynamic HSE"}
              </span>
            </div>

            {viewMode === "3d" ? (
              <Showroom3DViewer
                modelType="defender"
                paintHex={selectedColor.hex}
                paintName={selectedColor.name}
                accessoryPack={selectedPack}
              />
            ) : (
              <div className="overflow-hidden rounded-3xl border border-white/10 bg-obsidian">
                <img
                  src={defender.hero_image_url}
                  alt="Land Rover Defender L663"
                  className="h-[460px] sm:h-[540px] w-full object-cover"
                />
                <div className="border-t border-white/10 px-5 py-3 text-xs text-white/60 flex justify-between">
                  <span>Genuine Land Rover Defender (L663) Photograph</span>
                  <span className="font-mono text-acid">Wikimedia Commons Verified</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CONFIGURATOR: COLORS, VARIANTS & ACCESSORY PACKS */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-3xl p-6 sm:p-10 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-acid">
                Bespoke Configuration
              </p>
              <h2 className="font-display text-3xl font-bold text-white">
                Indian Pricing, Variants &amp; Customization
              </h2>
            </div>
            {activeVariant && (
              <div className="text-right">
                <p className="font-mono text-xs text-white/55">Selected Ex-Showroom (India)</p>
                <p className="font-display text-3xl font-extrabold text-acid">
                  {formatExactINR(activeVariant.ex_showroom_inr)}
                </p>
              </div>
            )}
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Variants */}
            <div className="lg:col-span-7 space-y-3">
              <h3 className="font-mono text-xs uppercase tracking-widest text-white/60">
                1. Select Verified Variant ({variants.length})
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {variants.map((v, idx) => {
                  const selected = idx === selectedVariantIdx;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      className={`text-left rounded-2xl border p-4 transition ${
                        selected
                          ? "border-acid bg-cobalt/15 shadow-cobalt"
                          : "border-white/10 bg-midnight/60 hover:border-white/30"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-sm text-white">{v.name}</p>
                        {v.is_locally_assembled && (
                          <span className="shrink-0 rounded-full bg-acid/20 px-2 py-0.5 font-mono text-[10px] text-acid">
                            CKD India
                          </span>
                        )}
                      </div>
                      <p className="mt-1 font-mono text-xs text-white/60">
                        {v.power_bhp} · {v.torque_nm} · {v.fuel_type}
                      </p>
                      <p className="mt-2 font-display text-lg font-bold text-acid">
                        {formatINR(v.ex_showroom_inr)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Colors & Packs */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <h3 className="font-mono text-xs uppercase tracking-widest text-white/60 mb-3">
                  2. Exterior Finish — <span className="text-white">{selectedColor.name}</span>
                </h3>
                <div className="flex flex-wrap gap-3">
                  {defender.colors.map((c) => {
                    const active = c.name === selectedColor.name;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c)}
                        title={`${c.name} (${c.finish})`}
                        className={`flex h-11 w-11 items-center justify-center rounded-full border-2 transition ${
                          active ? "border-acid scale-110" : "border-white/25 hover:scale-105"
                        }`}
                        style={{ backgroundColor: c.hex }}
                      >
                        {active && <Check className="h-4 w-4 text-acid drop-shadow" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="font-mono text-xs uppercase tracking-widest text-white/60 mb-3">
                  3. Accessory Pack
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedPack("Standard")}
                    className={`rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                      selectedPack === "Standard"
                        ? "border-acid bg-acid/10 text-acid font-semibold"
                        : "border-white/10 bg-midnight/60 text-white/75"
                    }`}
                  >
                    Standard Trim
                  </button>
                  {(defender.accessory_packs || []).map((pack) => (
                    <button
                      key={pack.name}
                      type="button"
                      onClick={() => setSelectedPack(pack.name)}
                      className={`rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                        selectedPack === pack.name
                          ? "border-acid bg-acid/10 text-acid font-semibold"
                          : "border-white/10 bg-midnight/60 text-white/75"
                      }`}
                    >
                      {pack.name}
                    </button>
                  ))}
                </div>
                {selectedPack !== "Standard" && (
                  <p className="mt-2 text-xs text-white/60">
                    {defender.accessory_packs?.find((p) => p.name === selectedPack)?.summary}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setBookingOpen(true)}
                className="btn-acid w-full"
              >
                Reserve This Configuration
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* INTERIOR EXPLORATION */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="font-mono text-xs uppercase tracking-widest text-acid">
              Cockpit &amp; Cabin Architecture
            </p>
            <h2 className="font-display text-3xl font-bold text-white">
              Interior Exploration &amp; Terrain Intelligence
            </h2>
            <div className="space-y-3">
              {hotspots.map((spot, idx) => (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setActiveHotspotIdx(idx)}
                  className={`w-full text-left rounded-2xl border p-4 transition ${
                    idx === activeHotspotIdx
                      ? "border-cobalt bg-cobalt/15 shadow-cobalt"
                      : "border-white/10 bg-obsidian/70 hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{spot.title}</span>
                    <span className="font-mono text-[11px] text-acid">0{idx + 1}</span>
                  </div>
                  <p className="text-xs text-white/60 mt-1">{spot.subtitle}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 glass-panel rounded-3xl overflow-hidden">
            {defender.interior_image_url && (
              <img
                src={defender.interior_image_url}
                alt="Land Rover Defender Showcase"
                className="h-72 w-full object-cover"
              />
            )}
            {activeHotspot && (
              <div className="p-6 space-y-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase text-acid">
                  <Compass className="h-3.5 w-3.5" /> Selected Feature
                </span>
                <h3 className="font-display text-2xl font-bold text-white">
                  {activeHotspot.title}
                </h3>
                <p className="text-sm text-white/75 leading-relaxed">
                  {activeHotspot.detail}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* VERIFIED SPECIFICATIONS + ACTIVE OFFERS */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 glass-panel rounded-3xl p-6 sm:p-8">
            <div className="flex items-center gap-2 mb-5">
              <Gauge className="h-5 w-5 text-acid" />
              <h2 className="font-display text-2xl font-bold text-white">
                Verified Defender Specifications
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {Object.entries(defender.specs || {}).map(([key, value]) => (
                <div
                  key={key}
                  className="rounded-xl border border-white/10 bg-midnight/70 p-3.5"
                >
                  <p className="font-mono text-[10px] uppercase tracking-wider text-white/50">
                    {key.replace(/_/g, " ")}
                  </p>
                  <p className="mt-1 text-sm font-medium text-white">{value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 glass-panel rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Shield className="h-5 w-5 text-cobalt" />
                <h3 className="font-display text-xl font-bold text-white">
                  Verified Dealership Offers
                </h3>
              </div>
              {offers.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-midnight/50 p-5 text-sm text-white/65 space-y-2">
                  <p className="font-semibold text-white">No Active Public Offers</p>
                  <p className="text-xs leading-relaxed">
                    Fortuner Motors publishes only verified dealership offers managed by
                    authorized administrators. Contact our concierge for bespoke corporate
                    or fleet allocations.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {offers.map((offer) => (
                    <div
                      key={offer.id}
                      className="rounded-2xl border border-acid/40 bg-acid/5 p-4"
                    >
                      <p className="font-semibold text-white">{offer.title}</p>
                      <p className="text-xs text-acid mt-1">{offer.discount_summary}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <Link href="/contact" className="btn-cobalt mt-6 w-full">
              Request Corporate Quote
            </Link>
          </div>
        </div>
      </section>

      {/* EMI CALCULATOR */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <EMICalculator
          defaultPriceInr={activeVariant?.ex_showroom_inr || defender.ex_showroom_min_inr}
          vehicleLabel={activeVariant ? `Defender ${activeVariant.name}` : defender.name}
        />
      </section>

      {/* COMPETITOR COMPARISONS */}
      {competitors.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-6">
            <p className="font-mono text-xs uppercase tracking-widest text-acid">
              Segment Benchmark
            </p>
            <h2 className="font-display text-3xl font-bold text-white">
              Defender vs Indian Rivals
            </h2>
          </div>

          <div className="overflow-x-auto glass-panel rounded-3xl">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-obsidian/90 font-mono text-xs uppercase text-acid">
                <tr>
                  <th className="p-4">Model</th>
                  <th className="p-4">Ex-Showroom India</th>
                  <th className="p-4">Engine</th>
                  <th className="p-4">Power / Torque</th>
                  <th className="p-4">Clearance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                <tr className="bg-cobalt/10">
                  <td className="p-4 font-bold text-white">Land Rover Defender (L663)</td>
                  <td className="p-4 font-mono text-acid">₹99.00 Lakh – ₹2.62 Cr</td>
                  <td className="p-4 text-white/80">2.0T / 3.0 MHEV / 4.4L V8</td>
                  <td className="p-4 text-white/80">296–626 bhp / 400–750+ Nm</td>
                  <td className="p-4 font-mono text-white">293 mm</td>
                </tr>
                {competitors.map((comp) => (
                  <tr key={comp.id} className="hover:bg-white/5">
                    <td className="p-4 font-semibold text-white">{comp.competitor_name}</td>
                    <td className="p-4 font-mono text-white/80">{comp.price_range_inr}</td>
                    <td className="p-4 text-white/75">{comp.engine}</td>
                    <td className="p-4 text-white/75">
                      {comp.power_bhp} / {comp.torque_nm}
                    </td>
                    <td className="p-4 font-mono text-white/75">{comp.ground_clearance_mm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TOYOTA FORTUNER DYNASTY */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-acid">
              Complete Heritage &amp; Modern Lineup
            </p>
            <h2 className="font-display text-3xl font-bold text-white">
              The Toyota Fortuner Dynasty
            </h2>
            <p className="text-sm text-white/65 mt-1">
              From the 2009 Gen 1 3.0L D-4D original to the 2021+ Facelift &amp; Legender.
            </p>
          </div>
          <Link href="/new-cars" className="btn-ghost">
            <Layers className="h-4 w-4" /> Explore All Models
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {fortuners.map((car) => (
            <Link
              key={car.slug}
              href={`/new-cars/${car.slug}`}
              className="group glass-panel overflow-hidden rounded-3xl transition hover:border-cobalt hover:shadow-cobalt"
            >
              <div className="relative h-52 overflow-hidden bg-midnight">
                <img
                  src={car.hero_image_url}
                  alt={car.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-midnight/85 border border-white/15 px-3 py-1 font-mono text-[10px] uppercase text-acid">
                  {car.year_range}
                </span>
              </div>
              <div className="p-5 space-y-2">
                <h3 className="font-display text-lg font-bold text-white group-hover:text-acid transition">
                  {car.name}
                </h3>
                <p className="text-xs text-white/60 line-clamp-2">{car.tagline}</p>
                <div className="pt-2 flex items-center justify-between border-t border-white/10">
                  <span className="font-mono text-xs font-bold text-acid">
                    {formatINR(car.ex_showroom_min_inr)} – {formatINR(car.ex_showroom_max_inr)}
                  </span>
                  <span className="text-xs text-white/70 group-hover:text-white">
                    Specs →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        bookingType="test_drive"
        vehicleId={defender.id}
        vehicleName={defender.name}
        variantName={activeVariant?.name}
        branches={branches}
        configuration={{
          color: selectedColor.name,
          accessory_pack: selectedPack,
          variant: activeVariant?.name,
        }}
      />
    </div>
  );
}
