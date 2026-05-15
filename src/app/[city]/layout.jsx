import { notFound } from "next/navigation";
import CityPreferenceSync from "../components/CityPreferenceSync";
import { getBackendCityBySlug } from "@/lib/serverCities";

export default async function CityLayout({ children, params }) {
  const { city } = await params;
  const cityRecord = await getBackendCityBySlug(city);

  if (!cityRecord) {
    notFound();
  }

  return (
    <>
      <CityPreferenceSync city={cityRecord.slug} />
      {children}
    </>
  );
}
