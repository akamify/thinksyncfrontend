import type { Metadata } from 'next';
import Header from '@/components/common/Header';
import Breadcrumb from '@/components/common/Breadcrumb';
import PricingPlansInteractive from './components/PricingPlansInteractive';

export const metadata: Metadata = {
  title: 'Pricing Plans - ThinkSync',
  description: 'Explore flexible co-working space membership plans including hourly passes, day passes, weekly passes, monthly memberships, flex passes, and corporate solutions with transparent GST pricing for Indian market.',
};

export default function PricingPlansPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="mx-auto max-w-9xl px-4 py-8 md:px-6 lg:px-8">
        <Breadcrumb />
        
        <PricingPlansInteractive />
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card">
        <div className="mx-auto max-w-9xl px-4 py-8 md:px-6 lg:px-8">
          <div className="text-center">
            <p className="font-body text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} ThinkSync. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}