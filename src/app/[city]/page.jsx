import Header from "@/components/common/Header";
import HeroSection from "../components/HeroSection";
import MembershipPackages from "../components/MembershipPackages";
import OffersBanner from "../components/OffersBanner";
import PartnersCarousel from "../components/PartnersCarousel";
import Testimonials from "../components/Testimonials";
import BlogPreview from "../components/BlogPreview";
import Footer from "../components/Footer";
import { formatCityLabel, getBackendCityBySlug } from "@/lib/serverCities";

export async function generateMetadata({ params }) {
  const { city } = await params;
  const cityRecord = await getBackendCityBySlug(city);
  const cityName = cityRecord?.name || formatCityLabel(city);

  return {
    title: cityName
      ? `ThinkSync | Coworking Spaces in ${cityName}`
      : "ThinkSync | Coworking Spaces",
    description: cityName
      ? `Discover premium coworking spaces in ${cityName}. Browse flexible office solutions, private offices, and managed workspaces.`
      : "Discover premium coworking spaces across India.",
  };
}

export default async function CityPage({ params }) {
  const { city } = await params;
  const cityRecord = await getBackendCityBySlug(city);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection city={cityRecord?.slug || city} cityLabel={cityRecord?.name} />
        <MembershipPackages />
        <OffersBanner />
        <PartnersCarousel />
        <Testimonials />
        <BlogPreview />
      </main>

      <Footer />
    </div>
  );
}
