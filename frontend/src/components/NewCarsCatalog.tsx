"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, GitCompare, Search } from "lucide-react";
import { formatINR } from "@/lib/api";
import type { Vehicle } from "@/types/showroom";

export function NewCarsCatalog({
  vehicles,
  initialQuery = "",
}: {
  vehicles: Vehicle[];
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [brandFilter, setBrandFilter] = useState<string>("All");
  const [availabilityFilter, setAvailabilityFilter] = useState<string>("All");
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);

  const filtered = useMemo(() => {
    return vehicles.filter((v) => {
      if (brandFilter !== "All" && v.brand !== brandFilter) return false;
      if (availabilityFilter === "New" && !v.is_new_car_available) return false;
      if (availabilityFilter === "Heritage" && v.is_new_car_available) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${v.name} ${v.brand} ${v.generation} ${v.tagline}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [vehicles, brandFilter, availabilityFilter, query]);

  const toggleCompare = (slug: string) => {
    setCompareSlugs((prev) =>
      prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : prev.length < 3
          ? [...prev, slug]
          : prev
    );
  };

  return (
    <div className="space-y-8">
      <div className="glass-panel rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/45" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Land Rover Defender, Fortuner Gen 1, Gen 2, Legender..."
            className="w-full rounded-full border border-white/15 bg-midnight pl-11 pr-4 py-2.5 text-sm text-white focus:border-cobalt focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {["All", "Land Rover", "Toyota"].map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBrandFilter(b)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                brandFilter === b
                  ? "bg-cobalt text-white shadow-cobalt"
                  : "bg-white/5 text-white/75 hover:bg-white/10"
              }`}
            >
              {b}
            </button>
          ))}
          {["All", "New", "Heritage"].map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAvailabilityFilter(a)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                availabilityFilter === a
                  ? "bg-acid text-midnight font-bold"
                  : "bg-white/5 text-white/75 hover:bg-white/10"
              }`}
            >
              {a === "All" ? "All Eras" : a === "New" ? "Current Lineup" : "Heritage Gens"}
            </button>
          ))}
        </div>
      </div>

      {compareSlugs.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-acid/50 bg-acid/10 px-5 py-3">
          <span className="text-sm text-white">
            <strong className="text-acid">{compareSlugs.length}</strong> model(s) selected for comparison (max 3)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCompareSlugs([])}
              className="btn-ghost text-xs py-1.5"
            >
              Clear
            </button>
            <Link
              href={`/compare?slugs=${encodeURIComponent(compareSlugs.join(","))}`}
              className="btn-acid text-xs py-1.5"
            >
              <GitCompare className="h-3.5 w-3.5" /> Compare Now
            </Link>
          </div>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((car) => {
          const isCompared = compareSlugs.includes(car.slug);
          return (
            <div
              key={car.slug}
              className="glass-panel flex flex-col overflow-hidden rounded-3xl transition hover:border-cobalt"
            >
              <div className="relative h-56 bg-midnight">
                <img
                  src={car.hero_image_url}
                  alt={car.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-3 top-3 flex justify-between items-center">
                  <span className="rounded-full bg-midnight/85 border border-white/15 px-3 py-1 font-mono text-[10px] uppercase text-acid">
                    {car.generation}
                  </span>
                  <span className="rounded-full bg-cobalt/85 px-2.5 py-0.5 font-mono text-[10px] text-white">
                    {car.brand}
                  </span>
                </div>
              </div>

              <div className="flex-1 p-6 flex flex-col justify-between space-y-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-white">{car.name}</h2>
                  <p className="mt-1 text-xs text-white/65">{car.tagline}</p>
                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-midnight/70 p-2.5 border border-white/5">
                      <span className="text-white/45 block text-[10px] uppercase">Power</span>
                      <span className="font-mono text-white">{car.specs?.power_bhp || "—"}</span>
                    </div>
                    <div className="rounded-lg bg-midnight/70 p-2.5 border border-white/5">
                      <span className="text-white/45 block text-[10px] uppercase">Clearance</span>
                      <span className="font-mono text-white">{car.specs?.ground_clearance_mm || "—"}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 border-t border-white/10 pt-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase text-white/50">{car.price_note}</p>
                    <p className="font-display text-lg font-bold text-acid">
                      {formatINR(car.ex_showroom_min_inr)} – {formatINR(car.ex_showroom_max_inr)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/new-cars/${car.slug}`} className="btn-cobalt flex-1 py-2 text-xs">
                      Explore <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleCompare(car.slug)}
                      className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                        isCompared
                          ? "border-acid bg-acid text-midnight"
                          : "border-white/15 text-white/80 hover:border-acid"
                      }`}
                    >
                      {isCompared ? "Added" : "Compare"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
