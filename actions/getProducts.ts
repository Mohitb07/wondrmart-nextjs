import { BASE_URL } from "@/api";
import { Product } from "@/types";
import axios from "axios";

export const getAllProducts = async (
  filters: string,
  page: string,
  sortby: string,
  categorySlug?: string,
  brandIds: string[] = [],
  limit?: number
): Promise<Product[]> => {
  try {
    const res = await axios.post(BASE_URL + "/products", {
      query: filters,
      ...(categorySlug ? { categorySlug, brandIds } : {}),
      page,
      sortby,
      ...(typeof limit === "number" ? { limit } : {}),
    });
    return res.data;
  } catch (error) {
    throw error;
  }
};
