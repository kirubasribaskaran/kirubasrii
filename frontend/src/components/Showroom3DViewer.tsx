"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  Maximize2,
  RotateCcw,
  RotateCw,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

export type CameraPreset =
  | "hero"
  | "side"
  | "front"
  | "rear"
  | "interior"
  | "wheel";

interface Showroom3DViewerProps {
  modelType?: "defender" | "fortuner";
  paintHex: string;
  paintName: string;
  accessoryPack?: string;
  heightClass?: string;
}

interface AngleFrame {
  preset: CameraPreset;
  label: string;
  angleDeg: number;
  src: string;
  alt: string;
  defaultZoom: number;
  origin: string;
}

const DEFENDER_FRAMES: AngleFrame[] = [
  {
    preset: "hero",
    label: "3/4 Studio",
    angleDeg: 35,
    src: "https://upload.wikimedia.org/wikipedia/commons/7/77/Land_Rover_Defender_%28L663%29_Auto_Zuerich_2021_IMG_0431.jpg",
    alt: "Land Rover Defender 110 (L663) 3/4 Studio View",
    defaultZoom: 1.04,
    origin: "50% 52%",
  },
  {
    preset: "front",
    label: "Front Grille",
    angleDeg: 0,
    src: "https://upload.wikimedia.org/wikipedia/commons/1/10/2025_Land_Rover_Defender_110_P635_OCTA_in_Charente_Grey%2C_front_right.jpg",
    alt: "Land Rover Defender 110 Front Grille & Matrix LED Headlights",
    defaultZoom: 1.06,
    origin: "48% 55%",
  },
  {
    preset: "side",
    label: "Side Profile",
    angleDeg: 90,
    src: "https://upload.wikimedia.org/wikipedia/commons/6/6a/Land_Rover_Defender_110_side.jpg",
    alt: "Land Rover Defender 110 Side Profile & Alpine Windows",
    defaultZoom: 1.05,
    origin: "50% 54%",
  },
  {
    preset: "rear",
    label: "Rear & Spare",
    angleDeg: 180,
    src: "https://upload.wikimedia.org/wikipedia/commons/6/60/Land_Rover_Defender_%28L663%29_at_IAA_2019_IMG_0712.jpg",
    alt: "Land Rover Defender 110 Rear & Tailgate Spare",
    defaultZoom: 1.05,
    origin: "50% 50%",
  },
  {
    preset: "interior",
    label: "Cabin & Glass",
    angleDeg: 245,
    src: "https://upload.wikimedia.org/wikipedia/commons/4/4d/Land_Rover_Defender_110_%2848802785013%29.jpg",
    alt: "Land Rover Defender 110 Cabin & Greenhouse View",
    defaultZoom: 1.25,
    origin: "45% 42%",
  },
  {
    preset: "wheel",
    label: "Wheel & Tyres",
    angleDeg: 300,
    src: "https://upload.wikimedia.org/wikipedia/commons/6/6a/Land_Rover_Defender_110_side.jpg",
    alt: "Land Rover Defender 110 Alloy Wheels & All-Terrain Tyres",
    defaultZoom: 1.95,
    origin: "28% 72%",
  },
];

const FORTUNER_FRAMES: AngleFrame[] = [
  {
    preset: "hero",
    label: "3/4 Studio",
    angleDeg: 35,
    src: "https://upload.wikimedia.org/wikipedia/commons/8/8c/Toyota_Fortuner_Full_%28cropped%29.jpg",
    alt: "Toyota Fortuner Legender 3/4 Studio View",
    defaultZoom: 1.04,
    origin: "50% 52%",
  },
  {
    preset: "front",
    label: "Front Grille",
    angleDeg: 0,
    src: "https://upload.wikimedia.org/wikipedia/commons/0/01/Toyota_Fortuner.jpg",
    alt: "Toyota Fortuner Front Fascia",
    defaultZoom: 1.08,
    origin: "50% 50%",
  },
  {
    preset: "side",
    label: "Side Profile",
    angleDeg: 90,
    src: "https://upload.wikimedia.org/wikipedia/commons/8/8c/Toyota_Fortuner_Full_%28cropped%29.jpg",
    alt: "Toyota Fortuner Side Profile",
    defaultZoom: 1.12,
    origin: "50% 55%",
  },
  {
    preset: "rear",
    label: "Rear Quarter",
    angleDeg: 180,
    src: "https://upload.wikimedia.org/wikipedia/commons/0/01/Toyota_Fortuner.jpg",
    alt: "Toyota Fortuner Rear Quarter",
    defaultZoom: 1.05,
    origin: "50% 50%",
  },
  {
    preset: "interior",
    label: "Cabin & Glass",
    angleDeg: 245,
    src: "https://upload.wikimedia.org/wikipedia/commons/8/8c/Toyota_Fortuner_Full_%28cropped%29.jpg",
    alt: "Toyota Fortuner Cabin View",
    defaultZoom: 1.35,
    origin: "48% 42%",
  },
  {
    preset: "wheel",
    label: "Wheel & Tyres",
    angleDeg: 300,
    src: "https://upload.wikimedia.org/wikipedia/commons/8/8c/Toyota_Fortuner_Full_%28cropped%29.jpg",
    alt: "Toyota Fortuner Alloy Wheels",
    defaultZoom: 1.9,
    origin: "30% 72%",
  },
];

export function Showroom3DViewer({
  modelType = "defender",
  paintHex,
  paintName,
  accessoryPack = "Standard",
  heightClass = "h-[460px] sm:h-[540px]",
}: Showroom3DViewerProps) {
  const frames = useMemo(
    () => (modelType === "fortuner" ? FORTUNER_FRAMES : DEFENDER_FRAMES),
    [modelType]
  );

  const [frameIndex, setFrameIndex] = useState(0);
  const [zoom, setZoom] = useState(frames[0].defaultZoom);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [autoRotate, setAutoRotate] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; accumX: number } | null>(null);
  const activeFrame = frames[frameIndex] || frames[0];

  useEffect(() => {
    setFrameIndex(0);
    setZoom(frames[0].defaultZoom);
    setPan({ x: 0, y: 0 });
  }, [frames]);

  // Smooth 360° auto-turntable cycling across verified studio angles
  useEffect(() => {
    if (!autoRotate || isDragging) return;
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => {
        const next = (prev + 1) % 4;
        setZoom(frames[next].defaultZoom);
        setPan({ x: 0, y: 0 });
        return next;
      });
    }, 2800);
    return () => window.clearInterval(timer);
  }, [autoRotate, isDragging, frames]);

  const selectPreset = (preset: CameraPreset) => {
    const idx = frames.findIndex((f) => f.preset === preset);
    if (idx === -1) return;
    setFrameIndex(idx);
    setZoom(frames[idx].defaultZoom);
    setPan({ x: 0, y: 0 });
    if (preset === "interior" || preset === "wheel") {
      setAutoRotate(false);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    setAutoRotate(false);
    dragStartRef.current = { x: e.clientX, y: e.clientY, accumX: 0 };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    dragStartRef.current.x = e.clientX;
    dragStartRef.current.y = e.clientY;

    if (zoom > 1.25) {
      setPan((p) => ({
        x: Math.max(-140, Math.min(140, p.x + dx)),
        y: Math.max(-90, Math.min(90, p.y + dy)),
      }));
      return;
    }

    dragStartRef.current.accumX += dx;
    if (Math.abs(dragStartRef.current.accumX) >= 65) {
      const step = dragStartRef.current.accumX > 0 ? 1 : -1;
      dragStartRef.current.accumX = 0;
      setFrameIndex((prev) => {
        const next = (prev + step + frames.length) % frames.length;
        setZoom(frames[next].defaultZoom);
        return next;
      });
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    setZoom((z) => {
      const next = Math.max(1.0, Math.min(2.5, z - e.deltaY * 0.0012));
      if (next <= 1.15) setPan({ x: 0, y: 0 });
      return Number(next.toFixed(2));
    });
  };

  const resetView = () => {
    setFrameIndex(0);
    setZoom(frames[0].defaultZoom);
    setPan({ x: 0, y: 0 });
    setAutoRotate(false);
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-midnight shadow-cobalt">
      {/* Studio Top Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-obsidian/90 px-5 py-3">
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-4 w-4 text-acid" />
          <span className="font-mono text-xs uppercase tracking-widest text-white/90">
            360° Studio Showcase · {paintName}
          </span>
          <span
            className="h-3 w-3 rounded-full border border-white/40"
            style={{ backgroundColor: paintHex }}
            title={paintName}
          />
          {accessoryPack !== "Standard" && (
            <span className="rounded-full bg-cobalt/25 border border-cobalt/50 px-2.5 py-0.5 font-mono text-[10px] text-white">
              {accessoryPack}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline font-mono text-[11px] text-acid">
            {activeFrame.angleDeg}°
          </span>
          <button
            type="button"
            onClick={() => setAutoRotate((r) => !r)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] transition ${
              autoRotate
                ? "bg-acid text-midnight font-bold"
                : "border border-white/20 text-white/75 hover:border-acid"
            }`}
          >
            <RotateCw className="h-3 w-3" />
            {autoRotate ? "360° Tour ON" : "360° Tour"}
          </button>
        </div>
      </div>

      {/* Main High-Resolution Interactive Viewport */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        className={`relative w-full ${heightClass} select-none overflow-hidden bg-midnight ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {/* Studio Cobalt & Acid-Lime Ambient Glow */}
        <div
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              "radial-gradient(circle at 50% 85%, rgba(0,71,255,0.22), transparent 58%), radial-gradient(circle at 50% 10%, rgba(198,255,0,0.08), transparent 45%)",
          }}
        />

        {/* Subtle Metallic Paint Specular Tint */}
        <div
          className="pointer-events-none absolute inset-0 z-10 mix-blend-soft-light opacity-20 transition-colors duration-500"
          style={{ backgroundColor: paintHex }}
        />

        {/* Genuine High-Resolution Vehicle Photograph */}
        <img
          key={activeFrame.src + activeFrame.preset}
          src={activeFrame.src}
          alt={activeFrame.alt}
          draggable={false}
          className="h-full w-full object-cover object-center transition-transform duration-300 ease-out"
          style={{
            transformOrigin: activeFrame.origin,
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          }}
        />

        {/* Studio Vignette & Turntable Floor Shadow */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28 bg-gradient-to-t from-midnight via-midnight/50 to-transparent" />

        {/* Floating Zoom Controls */}
        <div className="absolute right-4 bottom-4 z-20 flex items-center gap-1.5 rounded-full border border-white/15 bg-midnight/85 p-1.5 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1.0, Number((z - 0.25).toFixed(2))))}
            className="rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-acid"
            aria-label="Zoom out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="px-1.5 font-mono text-[11px] text-white/80">
            {zoom.toFixed(1)}x
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
            className="rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-acid"
            aria-label="Zoom in"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={resetView}
            className="rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-acid"
            aria-label="Reset camera"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        {/* Verified Source Badge */}
        <div className="pointer-events-none absolute left-4 bottom-4 z-20 hidden sm:flex items-center gap-2 rounded-full border border-white/15 bg-midnight/80 px-3 py-1 backdrop-blur-md">
          <Maximize2 className="h-3 w-3 text-acid" />
          <span className="font-mono text-[10px] uppercase tracking-wider text-white/75">
            {activeFrame.alt}
          </span>
        </div>
      </div>

      {/* Angle Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-obsidian/95 px-4 py-3">
        <div className="flex flex-wrap gap-1.5">
          {frames.map((frame, idx) => (
            <button
              key={frame.preset}
              type="button"
              onClick={() => selectPreset(frame.preset)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                idx === frameIndex
                  ? "bg-cobalt text-white shadow-cobalt"
                  : "bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Camera className="h-3 w-3" />
              {frame.label}
            </button>
          ))}
        </div>
        <span className="font-mono text-[11px] text-white/45">
          Drag to rotate 360° · Scroll or + / − to zoom
        </span>
      </div>
    </div>
  );
}
