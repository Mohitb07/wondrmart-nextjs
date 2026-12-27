import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useApplyCartSnapshot, useCartConflict } from "./useGetCart";
import { addToCart } from "@/actions/addToCart";
import toast from "react-hot-toast";

export default function useAddToCart() {
  const applyCartSnapshot = useApplyCartSnapshot();
  const conflict = useCartConflict();
  const router = useRouter();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: { id: string; price?: string }) => {
      if (!user) {
        router.push("/auth/signin");
        throw new Error("UNAUTHENTICATED");
      }
      return addToCart(data.id);
    },
    onSuccess: applyCartSnapshot,
    onError: (error) => {
      if (conflict(error)) return;
      if (error instanceof Error && error.message === "UNAUTHENTICATED") return;
      toast.error("Unable to add to cart");
    },
  });
}
