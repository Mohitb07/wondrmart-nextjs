import { isAxiosError } from "axios";
import { getCartItems } from "@/actions/getCartItems";
import { useAuth } from "@/context/AuthContext";
import { CartType, CustomError } from "@/types";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { newestCart } from "@/lib/cartCache";
import toast from "react-hot-toast";
import { MdErrorOutline } from "react-icons/md";

export const cartQueryKey = (userId?: string) => ["cartItems", userId] as const;

export function useCartKey() {
  const { user } = useAuth();
  return cartQueryKey(user?.customer_id ?? user?.id);
}

export function useCartConflict() {
  const client = useQueryClient();
  const key = useCartKey();
  return (error: unknown) => {
    if (!isAxiosError(error) || error.response?.status !== 409) return false;
    void client.invalidateQueries({ queryKey: key, exact: true });
    toast.error(error.response.data?.errors?.[0]?.message || "Your cart changed. Please check your cart.");
    return true;
  };
}

export function useApplyCartSnapshot() {
  const queryClient = useQueryClient();
  const key = useCartKey();
  return (snapshot: CartType) => {
    if (key[1] && snapshot.customer_id === key[1]) {
      queryClient.setQueryData<CartType>(key, current => newestCart(current, snapshot));
    }
  };
}

const useGetCart = <T = CartType>(select?: (cart: CartType) => T) => {
  const { user, loading: isUserLoading } = useAuth();
  const userId = user?.customer_id ?? user?.id;

  return useQuery<CartType, CustomError, T>({
    queryKey: cartQueryKey(userId),
    queryFn: ({ signal }) => getCartItems(signal),
    enabled: !!userId && !isUserLoading,
    select,
    structuralSharing: (current, incoming) => newestCart(current as CartType | undefined, incoming as CartType),
    staleTime: 30_000,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    retry: (failureCount, error: any) => {
      if (error?.response?.status === 401) return false;
      return failureCount < 2;
    },
    onError: (err) => {
      console.error("Error fetching cart items:", err);
      const errors = err.response?.data?.errors || [];
      if (errors.length > 0 && errors[0]?.message) {
        toast(errors[0].message, {
          icon: (
            <div className="text-red-500">
              <MdErrorOutline className="text-2xl" />
            </div>
          ),
          duration: 3000,
        });
      }
    },
  });
};

export default useGetCart;
