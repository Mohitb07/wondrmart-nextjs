import { BASE_URL } from "@/api";
import { Product } from "@/types";
import axios from "axios";

export const getSimilarProducts = async (
  productId: string,
  limit = 6
): Promise<Product[]> => {
  const res = await axios.get(`${BASE_URL}/products/${productId}/similar`, {
    params: { limit },
  });
  return res.data;
};
