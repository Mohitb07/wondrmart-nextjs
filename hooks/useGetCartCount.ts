import useGetCart from "./useGetCart";
import { CartType } from "@/types";

const selectCount = (cart: CartType) => cart.item_count;

export default function useGetCartCount() {
  return useGetCart(selectCount);
}
