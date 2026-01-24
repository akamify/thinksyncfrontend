import Header from '@/components/common/Header';
import type { Metadata } from 'next';
import HeroSection from './components/HeroSection';
import FeaturedListings from './components/FeaturedListings';
import MembershipPackages from './components/MembershipPackages';
import OffersBanner from './components/OffersBanner';
import PartnersCarousel from './components/PartnersCarousel';
import Testimonials from './components/Testimonials';
import BlogPreview from './components/BlogPreview';
import Footer from './components/Footer';


export const metadata: Metadata = {
  title: 'ThinkSync - Premium Co-working Space Marketplace | Find Your Perfect Workspace',
  description: 'Discover premium co-working spaces across India. From hourly passes to corporate plans, find flexible workspace solutions in 50+ cities with ThinkSync Marketplace.',
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        <FeaturedListings />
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