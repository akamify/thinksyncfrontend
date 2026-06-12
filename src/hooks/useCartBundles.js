'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { listBookingDrafts } from '../lib/api';

export const CART_BUNDLES_QUERY_KEY = ['cart-bundles'];

export function useCartBundles({ enabled = true, limit = 6, page = 1, focusId = '' } = {}) {
  const query = useQuery({
    queryKey: [...CART_BUNDLES_QUERY_KEY, page, limit, focusId],
    queryFn: async () => {
      const response = await listBookingDrafts({
        status: 'active',
        draftStage: 'cart',
        page,
        limit,
        focusId: focusId || undefined,
      });
      return {
        bundles: Array.isArray(response?.data?.drafts) ? response.data.drafts : [],
        pagination: response?.data?.pagination || {
          page: Math.max(1, Number(page || 1)),
          limit: Math.max(1, Number(limit || 6)),
          total: 0,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      };
    },
    staleTime: 15000,
    enabled,
  });

  const bundleCount = useMemo(
    () => Number(query.data?.pagination?.total || query.data?.bundles?.length || 0),
    [query.data]
  );

  return {
    ...query,
    bundles: query.data?.bundles || [],
    pagination:
      query.data?.pagination || {
        page: Math.max(1, Number(page || 1)),
        limit: Math.max(1, Number(limit || 6)),
        total: 0,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
    bundleCount,
  };
}
