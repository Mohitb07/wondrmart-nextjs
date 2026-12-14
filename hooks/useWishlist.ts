"use client";

import { useAuth } from "@/context/AuthContext";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getWishlistProducts, getWishlists, getWishlistStatus, WishlistStatus } from "@/actions/wishlist";

export function useWishlistAccount() {
  const { user, loading } = useAuth();
  return { customerId: user?.customer_id || user?.id, loading };
}

const wishlistKey = (customerId?: string) => ["wishlists", customerId] as const;

export function useWishlists() {
  const { customerId, loading } = useWishlistAccount();
  return useQuery({
    queryKey: [...wishlistKey(customerId), "lists"],
    queryFn: getWishlists,
    enabled: !loading && !!customerId,
  });
}

export function useWishlistStatus(productIds: string[]) {
  const { customerId, loading } = useWishlistAccount();
  const ids = Array.from(new Set(productIds)).sort();
  return useQuery({
    queryKey: [...wishlistKey(customerId), "status", ids],
    queryFn: async ({ signal }) => {
      const batches = [];
      for (let i = 0; i < ids.length; i += 100) {
        batches.push(getWishlistStatus(ids.slice(i, i + 100), signal));
      }
      const results = await Promise.all(batches);
      return Object.assign(Object.create(null) as WishlistStatus, ...results);
    },
    enabled: !loading && !!customerId && ids.length > 0,
    staleTime: 30_000,
  });
}

export function useWishlistProducts(id: string, page: number) {
  const { customerId, loading } = useWishlistAccount();
  return useQuery({
    queryKey: [...wishlistKey(customerId), "products", id, page],
    queryFn: ({ signal }) => getWishlistProducts(id, page, signal),
    enabled: !loading && !!customerId && !!id,
  });
}

export function useWishlistMutation<Variables, Result>(
  mutationFn: (variables: Variables) => Promise<Result>
) {
  const { customerId } = useWishlistAccount();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: wishlistKey(customerId) }),
  });
}
