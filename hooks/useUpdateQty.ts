import { useMutation } from "@tanstack/react-query";
import { addQuantity } from "@/actions/updateQty";
import { useApplyCartSnapshot, useCartConflict } from "./useGetCart";
import toast from "react-hot-toast";

export default function useUpdateQuantity() {
  const applyCartSnapshot = useApplyCartSnapshot();
  const conflict = useCartConflict();
  return useMutation({
    mutationFn: (data: { product_id: string; quantity: string; cart_id?: string; unit_amount?: string }) => {
      if (!data.cart_id) throw new Error("Cart unavailable");
      return addQuantity(data.product_id, data.quantity, data.cart_id);
    },
    onSuccess: applyCartSnapshot,
    onError: error => { if (!conflict(error)) toast.error("Unable to update cart quantity"); },
  });
}
