"use client";

import { useState } from "react";
import { Calendar, Check } from "lucide-react";
import { BookingModal } from "@/components/BookingModal";
import { Showroom3DViewer } from "@/components/Showroom3DViewer";
import { FALLBACK_BRANCHES, FALLBACK_VEHICLES } from "@/lib/fallback-data";

export default function VirtualShowroomPage() {
  const [modelType, setModelType] = useState<"defender" | "fortuner">("defender");
  const defender = FALLBACK_VEHICLES[0];
  const legender = FALLBACK_VEHICLES[1];
  const activeCar = modelType === "defender" ? defender : legender;

  const [color, setColor] = useState(activeCar.colors[0]);
  const [pack, setPack] = useState("Standard");
  const [bookingOpen, setBookingOpen] = useState(false);

  const switchModel = (m: "defender" | "fortuner") => {
    setModelType(m);
    const target = m === "defender" ? defender : legender;
    setColor(target.colors[0]);
    setPack("Standard");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-acid">
            Real-Time WebGL Studio
          </p>
          <h1 className="font-display text-4xl font-extrabold text-white mt-1">
            Virtual 3D Showroom
          </h1>
          <p className="mt-1 text-sm text-white/65">
            Orbit 360°, step inside the cockpit, switch studio finishes, and reserve a live
            guided video walkthrough.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => switchModel("defender")}
            className={`rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
              modelType === "defender"
                ? "bg-cobalt text-white shadow-cobalt"
                : "border border-white/15 text-white/75"
            }`}
          >
            Land Rover Defender
          </button>
          <button
            type="button"
            onClick={() => switchModel("fortuner")}
            className={`rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
              modelType === "fortuner"
                ? "bg-cobalt text-white shadow-cobalt"
                : "border border-white/15 text-white/75"
            }`}
          >
            Fortuner Legender
          </button>
        </div>
      </div>

      <Showroom3DViewer
        modelType={modelType}
        paintHex={color.hex}
        paintName={color.name}
        accessoryPack={pack}
        heightClass="h-[520px] sm:h-[600px]"
      />

      <div className="glass-panel rounded-3xl p-6 flex flex-wrap items-center justify-between gap-6">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <p className="font-mono text-[10px] uppercase text-white/50 mb-2">
              Finish: <span className="text-white">{color.name}</span>
            </p>
            <div className="flex gap-2.5">
              {activeCar.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-9 w-9 rounded-full border-2 flex items-center justify-center ${
                    c.name === color.name ? "border-acid scale-110" : "border-white/25"
                  }`}
                  style={{ backgroundColor: c.hex }}
                >
                  {c.name === color.name && <Check className="h-3.5 w-3.5 text-acid" />}
                </button>
              ))}
            </div>
          </div>

          {modelType === "defender" && (
            <div>
              <p className="font-mono text-[10px] uppercase text-white/50 mb-2">
                Expedition Pack
              </p>
              <div className="flex flex-wrap gap-2">
                {["Standard", "Explorer Pack", "Adventure Pack"].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPack(p)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                      pack === p
                        ? "bg-acid text-midnight"
                        : "border border-white/15 text-white/75"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setBookingOpen(true)}
          className="btn-acid"
        >
          <Calendar className="h-4 w-4" /> Book Live Virtual Walkthrough
        </button>
      </div>

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        bookingType="virtual_tour"
        vehicleId={activeCar.id}
        vehicleName={activeCar.name}
        branches={FALLBACK_BRANCHES}
        configuration={{ color: color.name, pack }}
      />
    </div>
  );
}
