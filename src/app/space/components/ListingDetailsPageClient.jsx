// src/components/listing/ListingDetailsPageClient.jsx
'use client';

import React, { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchSpaceDetails } from '../../../api/spaceApi';
import { useSpaceStore } from '../../../store/useSpaceStore';
import Header from '../../../components/common/Header';
import ListingDetailsInteractive from './ListingDetailsInteractive';

export default function ListingDetailsPageClient({ slug }) {
  const setSelectedSpace = useSpaceStore((s) => s.setSelectedSpace);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['space', slug],
    queryFn: () => fetchSpaceDetails(slug),
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (data) {
      setSelectedSpace(data);
    }
  }, [data, setSelectedSpace]);

  return (
    <>
      <Header />
      <main className="min-h-screen overflow-x-hidden bg-background">
        <ListingDetailsInteractive slug={slug} loading={isLoading} error={isError} />
      </main>
    </>
  );
}
