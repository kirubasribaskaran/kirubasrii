import { DefenderHomepageExperience } from "@/components/DefenderHomepageExperience";
import { getActiveOffers, getBranches, getVehicleBySlug, getVehicles } from "@/lib/api";
import { FALLBACK_BRANCHES, FALLBACK_VEHICLES } from "@/lib/fallback-data";

export default async function HomePage() {
  let vehicles = FALLBACK_VEHICLES;
  let branches = FALLBACK_BRANCHES;
  let offers: Awaited<ReturnType<typeof getActiveOffers>> = [];
  let defender = FALLBACK_VEHICLES[0];

  try {
    const [apiVehicles, apiDefender, apiBranches, apiOffers] = await Promise.all([
      getVehicles(),
      getVehicleBySlug("land-rover-defender"),
      getBranches(),
      getActiveOffers(),
    ]);
    if (apiVehicles.length > 0) vehicles = apiVehicles;
    if (apiDefender) defender = apiDefender;
    if (apiBranches.length > 0) branches = apiBranches;
    offers = apiOffers;
  } catch {
    // Graceful fallback to verified static dataset when backend server is offline
  }

  const fortuners = vehicles.filter((v) => v.brand === "Toyota");

  return (
    <DefenderHomepageExperience
      defender={defender}
      fortuners={fortuners}
      branches={branches}
      offers={offers}
    />
  );
}
