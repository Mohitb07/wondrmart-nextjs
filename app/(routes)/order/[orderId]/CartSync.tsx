"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { cartQueryKey, useCartKey } from "@/hooks/useGetCart";

export function CartSync() {
  const queryClient = useQueryClient();
  const [, userId] = useCartKey();
  const syncedUser = useRef<string>();

  useEffect(() => {
    if (!userId || syncedUser.current === userId) return;
    syncedUser.current = userId;

    const key = cartQueryKey(userId);
    // A fresh session has no cached cart to invalidate; the navbar loads it.
    if (queryClient.getQueryData(key) !== undefined) {
      void queryClient.invalidateQueries({ queryKey: key, exact: true });
    }
  }, [queryClient, userId]);

  return null;
}
