import Link from "next/link";
import { compareVehicles, formatINR, getVehicles } from "@/lib/api";
import { FALLBACK_VEHICLES } from "@/lib/fallback-data";

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ slugs?: string }>;
}) {
  const sp = await searchParams;
  const requestedSlugs = sp.slugs
    ? sp.slugs.split(",").map((s) => s.trim()).filter(Boolean)
    : ["land-rover-defender", "toyota-fortuner-legender", "toyota-fortuner-gen2-facelift"];

  let allVehicles = FALLBACK_VEHICLES;
  let compared = FALLBACK_VEHICLES.filter((v) => requestedSlugs.includes(v.slug));

  try {
    const [apiAll, apiComp] = await Promise.all([
      getVehicles(),
      compareVehicles(requestedSlugs),
    ]);
    if (apiAll.length > 0) allVehicles = apiAll;
    if (apiComp.length > 0) compared = apiComp;
  } catch {
    // fallback
  }

  const specRows: { label: string; get: (v: (typeof compared)[number]) => string }[] = [
    { label: "Brand", get: (v) => v.brand },
    { label: "Generation / Era", get: (v) => v.generation },
    {
      label: "Ex-Showroom Range",
      get: (v) => `${formatINR(v.ex_showroom_min_inr)} – ${formatINR(v.ex_showroom_max_inr)}`,
    },
    { label: "Engine", get: (v) => v.specs?.engine || "—" },
    { label: "Power", get: (v) => v.specs?.power_bhp || "—" },
    { label: "Torque", get: (v) => v.specs?.torque_nm || "—" },
    { label: "Transmission", get: (v) => v.specs?.transmission || "—" },
    { label: "Drivetrain", get: (v) => v.specs?.drivetrain || "—" },
    { label: "Ground Clearance", get: (v) => v.specs?.ground_clearance_mm || "—" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-acid">
            Side-by-Side Matrix
          </p>
          <h1 className="font-display text-4xl font-extrabold text-white mt-1">
            Compare Models &amp; Generations
          </h1>
        </div>
        <Link href="/new-cars" className="btn-cobalt text-xs">
          Select Models in Catalog
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {allVehicles.map((v) => (
          <Link
            key={v.slug}
            href={`/compare?slugs=${encodeURIComponent(
              Array.from(new Set([...requestedSlugs.slice(0, 2), v.slug])).join(",")
            )}`}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition ${
              compared.some((c) => c.slug === v.slug)
                ? "border-acid bg-acid/15 text-acid"
                : "border-white/15 text-white/70 hover:text-white"
            }`}
          >
            {v.name}
          </Link>
        ))}
      </div>

      <div className="overflow-x-auto glass-panel rounded-3xl">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-obsidian/90">
              <th className="p-5 font-mono text-xs uppercase text-white/50 w-48">
                Specification
              </th>
              {compared.map((v) => (
                <th key={v.slug} className="p-5 min-w-[220px]">
                  <img
                    src={v.hero_image_url}
                    alt={v.name}
                    className="h-32 w-full rounded-xl object-cover mb-3"
                  />
                  <Link
                    href={`/new-cars/${v.slug}`}
                    className="font-display text-lg font-bold text-white hover:text-acid"
                  >
                    {v.name}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {specRows.map((row) => (
              <tr key={row.label} className="hover:bg-white/5">
                <td className="p-4 font-mono text-xs uppercase text-white/55">{row.label}</td>
                {compared.map((v) => (
                  <td key={v.slug} className="p-4 text-white/85">
                    {row.get(v)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
