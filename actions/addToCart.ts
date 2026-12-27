import { axiosInstance } from "../api";
import { CartType } from "@/types";

export const addToCart = async (productId: string) => {
  try {
    const res = await axiosInstance.post<CartType>(`/carts`, {
      product_id: productId,
    });
    return res.data;
  } catch (error) {
    throw error;
  }
};
