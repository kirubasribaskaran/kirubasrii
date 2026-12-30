import { NewCarsCatalog } from "@/components/NewCarsCatalog";
import { getVehicles } from "@/lib/api";
import { FALLBACK_VEHICLES } from "@/lib/fallback-data";

export default async function NewCarsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  let vehicles = FALLBACK_VEHICLES;
  try {
    const apiVehicles = await getVehicles();
    if (apiVehicles.length > 0) vehicles = apiVehicles;
  } catch {
    // fallback
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-acid">
          Verified Indian Portfolio
        </p>
        <h1 className="font-display text-4xl font-extrabold text-white mt-1">
          New Cars &amp; Heritage Lineage
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-white/70">
          Explore the current Land Rover Defender (L663), Toyota Fortuner Legender, and
          every generation of the Toyota Fortuner from 2009 to today.
        </p>
      </div>

      <NewCarsCatalog vehicles={vehicles} initialQuery={sp.q || ""} />
    </div>
  );
}
