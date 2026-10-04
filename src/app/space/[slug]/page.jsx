// app/space/[slug]/page.jsx

import Header from "../../../components/common/Header";
import ListingDetailsInteractive from "../components/ListingDetailsInteractive";

export const metadata = {
  title: "Premium Co-working Space - ThinkSync Marketplace",
  description:
    "Explore detailed information about this premium co-working space including amenities, pricing plans, availability calendar, customer reviews, and location details to make an informed booking decision.",
};

export default async function ListingDetailsPage({ params, searchParams }) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const fromRoute = Array.isArray(resolvedSearchParams?.from)
    ? resolvedSearchParams.from[0]
    : resolvedSearchParams?.from || "";
  const recoverBundleId = Array.isArray(resolvedSearchParams?.recoverBundle)
    ? resolvedSearchParams.recoverBundle[0]
    : resolvedSearchParams?.recoverBundle || "";
  const recoverResourceId = Array.isArray(resolvedSearchParams?.recoverResource)
    ? resolvedSearchParams.recoverResource[0]
    : resolvedSearchParams?.recoverResource || "";

  return (
    <>
      <Header />
      <main className="min-h-screen bg-background">
        <ListingDetailsInteractive slug={slug} fromRoute={fromRoute} recoverBundleId={recoverBundleId} recoverResourceId={recoverResourceId} />
      </main>
    </>
  );
}
