"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock, ExternalLink, MapPin } from "lucide-react";
import { BookingModal } from "@/components/BookingModal";
import { getBranches } from "@/lib/api";
import { FALLBACK_BRANCHES } from "@/lib/fallback-data";
import type { Branch } from "@/types/showroom";

export default function BranchesPage() {
  const [branches, setBranches] = useState<Branch[]>(FALLBACK_BRANCHES);
  const [stateFilter, setStateFilter] = useState("All");
  const [bookingOpen, setBookingOpen] = useState(false);

  useEffect(() => {
    getBranches()
      .then((data) => {
        if (data.length > 0) setBranches(data);
      })
      .catch(() => {});
  }, []);

  const filtered = useMemo(
    () =>
      branches.filter((b) => stateFilter === "All" || b.state === stateFilter),
    [branches, stateFilter]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-acid">
            Verified Dealership Network
          </p>
          <h1 className="font-display text-4xl font-extrabold text-white mt-1">
            Showrooms &amp; Service Branches
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-white/70">
            Publicly listed Fortune Toyota touchpoints across Telangana &amp; Kerala,
            serving sales, U-Trust pre-owned, and authorized service.
          </p>
        </div>

        <div className="flex gap-2">
          {["All", "Telangana", "Kerala"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStateFilter(st)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                stateFilter === st
                  ? "bg-cobalt text-white shadow-cobalt"
                  : "bg-white/5 text-white/75"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((b) => (
          <div
            key={b.id}
            className="glass-panel rounded-3xl p-6 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-cobalt/20 border border-cobalt/40 px-3 py-1 font-mono text-[10px] uppercase text-white">
                  {b.branch_type}
                </span>
                <span className="font-mono text-xs text-acid">{b.state}</span>
              </div>
              <h2 className="font-display text-xl font-bold text-white">{b.name}</h2>
              <p className="text-xs leading-relaxed text-white/70 flex gap-2">
                <MapPin className="h-4 w-4 text-acid shrink-0 mt-0.5" />
                <span>
                  {b.address} — {b.pincode}
                </span>
              </p>
              <p className="text-xs text-white/55 flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-cobalt" />
                {b.hours}
              </p>
            </div>

            <div className="flex gap-2 pt-3 border-t border-white/10">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  b.map_query || b.address
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost flex-1 py-2 text-xs"
              >
                Map <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setBookingOpen(true)}
                className="btn-acid flex-1 py-2 text-xs"
              >
                Book Visit
              </button>
            </div>
          </div>
        ))}
      </div>

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        bookingType="test_drive"
        vehicleName="Showroom Visit / Test Drive"
        branches={branches}
      />
    </div>
  );
}
