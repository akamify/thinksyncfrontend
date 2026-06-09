// src/components/listing/ListingDetailsPageClient.jsx
'use client';

import React from 'react';
import Header from '../../../components/common/Header';
import ListingDetailsInteractive from './ListingDetailsInteractive';

export default function ListingDetailsPageClient({ slug }) {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-background">
        <ListingDetailsInteractive slug={slug} />
      </main>
    </>
  );
}
