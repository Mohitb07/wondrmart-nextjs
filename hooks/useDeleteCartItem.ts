import { deleteCartItem } from "@/actions/deleteCartItem";
import { useMutation } from "@tanstack/react-query";
import { useApplyCartSnapshot, useCartConflict } from "./useGetCart";
import toast from "react-hot-toast";

export type RemoveCartItemMutationData = { cartId: string; cartItemId: string };

const useRemoveCartItem = () => {
  const applyCartSnapshot = useApplyCartSnapshot();
  const conflict = useCartConflict();
  return useMutation({
    mutationFn: (data: RemoveCartItemMutationData) =>
      deleteCartItem(data.cartId, data.cartItemId),
    onSuccess: applyCartSnapshot,
    onError: (err: any) => {
      if (conflict(err)) return;
      //   toast({
      //     title: "Try again",
      //     description: "Unable to remove cart item",
      //     status: "error",
      //     position: "top-right",
      //     isClosable: true,
      //   });
      console.error(err);
      toast.error("Unable to remove cart item");
    },
  });
};

export default useRemoveCartItem;
