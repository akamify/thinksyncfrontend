import Header from "../../../components/common/Header";
import ListingDetailsSkeleton from "../components/ListingDetailsSkeleton";

export default function Loading() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-background">
        <ListingDetailsSkeleton />
      </main>
    </>
  );
}
