import { notFound } from "next/navigation";
import { VehicleDetailClient } from "@/components/VehicleDetailClient";
import { getBranches, getVehicleBySlug } from "@/lib/api";
import { FALLBACK_BRANCHES, FALLBACK_VEHICLES } from "@/lib/fallback-data";

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let vehicle = FALLBACK_VEHICLES.find((v) => v.slug === slug);
  let branches = FALLBACK_BRANCHES;

  try {
    const [apiVehicle, apiBranches] = await Promise.all([
      getVehicleBySlug(slug),
      getBranches(),
    ]);
    if (apiVehicle) vehicle = apiVehicle;
    if (apiBranches.length > 0) branches = apiBranches;
  } catch {
    // fallback
  }

  if (!vehicle) notFound();

  return <VehicleDetailClient vehicle={vehicle} branches={branches} />;
}
