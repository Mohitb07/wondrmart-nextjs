import axios from "axios";
import { useQuery } from "@tanstack/react-query";

export interface Category {
  slug: string;
  name: string;
  image_url?: string | null;
}

export interface Brand {
  id: string;
  name: string;
}

export function useCategories() {
  return useQuery(["categories"], async () =>
    (await axios.get<Category[]>("/api/categories")).data
  );
}

export function useBrands(slug: string) {
  return useQuery(
    ["brands", slug],
    async () =>
      (
        await axios.get<Brand[]>(
          `/api/categories/${encodeURIComponent(slug)}/brands`
        )
      ).data,
    { enabled: Boolean(slug) }
  );
}
