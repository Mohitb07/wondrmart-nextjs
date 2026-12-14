import { axiosInstance } from "@/api";
import { isAxiosError } from "axios";

export type Wishlist = {
  wishlist_id: string;
  name: string;
  _count: { items: number };
};

export type WishlistStatus = Record<string, string[]>;

type WishlistProducts = {
  items: {
    addedAt: string;
    product: {
      product_id: string;
      name: string;
      price: string;
      image_url: string;
    };
  }[];
  count: number;
  page: number;
  limit: number;
};

const listPath = (id: string) => `/wishlists/${encodeURIComponent(id)}`;
const productPath = (id: string, productId: string) =>
  `${listPath(id)}/products/${encodeURIComponent(productId)}`;

export async function getWishlists() {
  const { data } = await axiosInstance.get<Wishlist[]>("/wishlists");
  return data;
}

export async function getWishlistStatus(productIds: string[], signal?: AbortSignal) {
  const { data } = await axiosInstance.post<WishlistStatus>(
    "/wishlists/status",
    { productIds },
    { signal }
  );
  return data;
}

export async function getWishlistProducts(id: string, page: number, signal?: AbortSignal) {
  const { data } = await axiosInstance.get<WishlistProducts>(`${listPath(id)}/products`, {
    params: { page },
    signal,
  });
  return data;
}

export async function createWishlist(name: string, productId?: string) {
  const { data } = await axiosInstance.post<Wishlist>("/wishlists", { name, productId });
  return data;
}

export async function renameWishlist(id: string, name: string) {
  await axiosInstance.patch(listPath(id), { name });
}

export async function deleteWishlist(id: string) {
  await axiosInstance.delete(listPath(id));
}

export async function saveToDefaultWishlist(productId: string) {
  await axiosInstance.put(productPath("default", productId));
}

export async function setWishlistMembership(id: string, productId: string, saved: boolean) {
  const path = productPath(id, productId);
  if (saved) await axiosInstance.put(path);
  else await axiosInstance.delete(path);
}

export function wishlistErrorMessage(error: unknown, fallback: string) {
  if (!isAxiosError<{ errors?: { message: string }[] }>(error)) return fallback;
  return error.response?.data?.errors?.[0]?.message || fallback;
}
