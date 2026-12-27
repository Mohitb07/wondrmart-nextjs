import { axiosInstance } from "../api";
import { CartType } from "@/types";

export const addQuantity = async (
  productId: string,
  quantity: string,
  cartId: string
) => {
  try {
    const res = await axiosInstance.patch<CartType>("/carts", {
      product_id: productId,
      quantity,
      cart_id: cartId,
    });
    return res.data;
  } catch (error) {
    throw error;
  }
};
