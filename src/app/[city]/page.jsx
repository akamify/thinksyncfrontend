import Header from "@/components/common/Header";
import HeroSection from "../components/HeroSection";
import OffersBanner from "../components/OffersBanner";
import PartnersCarousel from "../components/PartnersCarousel";
import Testimonials from "../components/Testimonials";
import BlogPreview from "../components/BlogPreview";
import Footer from "../components/Footer";
import MarketplaceServiceShowcase from "../components/MarketplaceServiceShowcase"
import { formatCityLabel, getBackendCityBySlug } from "@/lib/serverCities";

import RentLongTerm from "../components/RentLongTerm";
import RentShortTerm from "../components/RentShortTerm"
import WhyChoose from "../components/WhyChoose"
import LandingMarketplaceSections from "../components/LandingMarketplaceSections";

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
        <RentLongTerm city={cityRecord?.slug || city} cityLabel={cityRecord?.name} />
        <RentShortTerm city={cityRecord?.slug || city} cityLabel={cityRecord?.name} />
       
        <MarketplaceServiceShowcase city={cityRecord?.slug || city} cityLabel={cityRecord?.name} />

        <LandingMarketplaceSections city={cityRecord?.slug || city} cityLabel={cityRecord?.name} />
        <WhyChoose />
        <OffersBanner />
        <PartnersCarousel />
        <Testimonials />
        <BlogPreview />
      </main>

      <Footer />
    </div>
  );
}
