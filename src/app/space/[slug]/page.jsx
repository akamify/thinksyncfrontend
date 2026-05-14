// app/space/[slug]/page.jsx

import Header from "../../../components/common/Header";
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
        <ListingDetailsInteractive slug={slug} />
      </main>
    </>
  );
}