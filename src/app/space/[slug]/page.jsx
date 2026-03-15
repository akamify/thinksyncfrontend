// app/space/[slug]/page.jsx

import Header from "../../../components/common/Header";
import Breadcrumb from "../../../components/common/Breadcrumb";
import ListingDetailsInteractive from "../components/ListingDetailsInteractive";

export const metadata = {
  title: "Premium Co-working Space - ThinkSync Marketplace",
  description:
    "Explore detailed information about this premium co-working space including amenities, pricing plans, availability calendar, customer reviews, and location details to make an informed booking decision.",
};

export default function ListingDetailsPage({ params }) {
  const { slug } = params; // ⭐ VERY IMPORTANT

  return (
    <>
      <Header />

      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-9xl px-4 md:px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: "Home", href: "/landing-page" },
              { label: "Browse Spaces", href: "/listings-grid" },
              { label: "Listing Details" },
            ]}
          />
        </div>

        {/* ⭐ MAIN INTERACTIVE */}
        <ListingDetailsInteractive slug={slug} />
      </main>
    </>
  );
}