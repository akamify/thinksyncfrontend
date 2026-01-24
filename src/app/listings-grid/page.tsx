import type { Metadata } from 'next';
import Header from '@/components/common/Header';
import SearchBar from '@/components/common/SearchBar';
import Breadcrumb from '@/components/common/Breadcrumb';
import ListingsGridInteractive from './ListingsGridInteractive';

export const metadata: Metadata = {
  title: 'Browse Co-working Spaces - ThinkSync',
  description: 'Discover and filter premium co-working spaces across India. Find the perfect workspace with flexible pricing, modern amenities, and convenient locations for your business needs.',
};

export default function ListingsGridPage() {
  return (
    <>
      <Header />
      
      <main className="min-h-screen bg-background">
        {/* Hero Section with Search */}
        <section className="bg-gradient-to-br from-primary/5 via-background to-secondary/5 py-12">
          <div className="mx-auto max-w-9xl px-4 md:px-6 lg:px-8">
            <Breadcrumb />
            
            <div className="mb-8 space-y-3 text-center">
              <h1 className="font-heading text-4xl font-semibold text-foreground md:text-5xl">
                Find Your Perfect Workspace
              </h1>
              <p className="mx-auto max-w-2xl font-body text-lg text-muted-foreground">
                Browse through our curated collection of premium co-working spaces across India
              </p>
            </div>

            <div className="flex justify-center">
              <SearchBar variant="hero" />
            </div>
          </div>
        </section>

        {/* Listings Grid Section */}
        <ListingsGridInteractive />
      </main>
    </>
  );
}