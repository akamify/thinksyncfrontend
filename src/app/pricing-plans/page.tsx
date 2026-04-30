import type { Metadata } from 'next';
import Header from '@/components/common/Header';
import Breadcrumb from '@/components/common/Breadcrumb';
import PricingPlansInteractive from './components/PricingPlansInteractive';
import Footer from '@/components/common/FooterPricingShare';

export const metadata: Metadata = {
  title: 'Pricing Plans - ThinkSync',
  description: 'Explore flexible co-working space membership plans including hourly passes, day passes, weekly passes, monthly memberships, flex passes, and corporate solutions with transparent GST pricing for Indian market.',
};

export default function PricingPlansPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="mx-auto max-w-8xl px-4 py-8 md:px-6 lg:px-8">
        <Breadcrumb />
        
        <PricingPlansInteractive />
      </main>

      {/* Footer */}
    <Footer />
    </div>
  );
}