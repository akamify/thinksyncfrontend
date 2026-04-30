// src/components/listing/ListingDetailsPageClient.jsx
"use client";

import React, { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchSpaceDetails } from "../../../api/spaceApi";
import { useSpaceStore } from "../../../store/useSpaceStore";
import Header from "../../../components/common/Header";
import Breadcrumb from "../../../components/common/Breadcrumb";
import ListingDetailsInteractive from "./ListingDetailsInteractive";

export default function ListingDetailsPageClient({ slug }) {
  const setSelectedSpace = useSpaceStore((s) => s.setSelectedSpace);
  const selectedSpace = useSpaceStore((s) => s.selectedSpace);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["space", slug],
    queryFn: () => fetchSpaceDetails(slug),
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (data) {
      setSelectedSpace(data);
    }
  }, [data, setSelectedSpace]);

  // If user navigated via listing card, store may already have the space; otherwise we fetch.
  const spaceName = selectedSpace?.name || (data && data.name) || "Listing Details";

  return (
    <>
      <Header />
      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-8xl px-4 md:px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: "Home", href: "/landing-page" },
              { label: "Browse Spaces", href: "/listings-grid" },
              { label: spaceName, href: `/space/${slug}` },
            ]}
          />
        </div>

        {/* render interactive component — it will read selectedSpace from store */}
        <ListingDetailsInteractive slug={slug} loading={isLoading} error={isError} />
      </main>
    </>
  );
}