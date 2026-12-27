import { axiosInstance } from "@/api";
import { CartType } from "@/types";

export const getCartItems = async (signal?: AbortSignal): Promise<CartType> => {
  try {
    const res = await axiosInstance.get<CartType>("/cart", { signal });
    const items = res.data.cart_items ?? [];
    return {
      ...res.data,
      version: res.data.version ?? 0,
      cart_items: items,
      item_count: res.data.item_count ?? new Set(items.map((item) => item.product_id)).size,
      total_quantity: res.data.total_quantity ?? items.reduce((sum, item) => sum + Number(item.quantity), 0),
      subtotal: res.data.subtotal ?? items.reduce((sum, item) => sum + Number(item.quantity) * Number(item.product.price), 0).toFixed(2),
    };
  } catch (error) {
    console.error("Error fetching cart items", error);
    throw error;
  }
};


