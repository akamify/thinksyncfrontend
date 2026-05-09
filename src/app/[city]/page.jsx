import Header from "@/components/common/Header";
import HeroSection from "../components/HeroSection";
import FeaturedListings from "../components/FeaturedListings";
import MembershipPackages from "../components/MembershipPackages";
import OffersBanner from "../components/OffersBanner";
import PartnersCarousel from "../components/PartnersCarousel";
import Testimonials from "../components/Testimonials";
import BlogPreview from "../components/BlogPreview";
import Footer from "../components/Footer";
import CityPreferenceSync from "../components/CityPreferenceSync";

function formatCityName(city = "") {
    return city
        .replace(/-/g, " ")
        .split(" ")
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

export function generateMetadata({ params }) {
    const city = params?.city || "";
    const cityName = formatCityName(city);

    return {
        title: cityName
            ? `ThinkSync | Coworking Spaces in ${cityName}`
            : "ThinkSync | Coworking Spaces",
        description: cityName
            ? `Discover premium coworking spaces in ${cityName}. Browse flexible office solutions, private offices, and managed workspaces.`
            : "Discover premium coworking spaces across India.",
    };
}

export default function CityPage({ params }) {
    const city = params?.city || "";
    const cityName = formatCityName(city);

    return (
        <div className="min-h-screen bg-background">
            <CityPreferenceSync city={city} />
            <Header />
            <main>
                <HeroSection city={cityName} />
                <FeaturedListings city={city} />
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