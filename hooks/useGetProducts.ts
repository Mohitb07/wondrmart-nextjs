import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";

import { getAllProducts, ProductsResponse } from "@/actions/getProducts";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CustomError } from "../types";

const useGetProducts = (
  queryKey: string,
  page: string,
  sortby: string,
  categorySlug?: string,
  brandIds: string[] = [],
  limit?: number
) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const query = useQuery<ProductsResponse, CustomError>({
    queryKey: ["products", queryKey, page, sortby, categorySlug, brandIds, limit],
    queryFn: () =>
      getAllProducts(queryKey, page, sortby, categorySlug, brandIds, limit),
    keepPreviousData: true,
    refetchOnWindowFocus: false,
  });

  const onPageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    router.push(`${pathname}?${params.toString()}`);
  };

  return {
    ...query,
    onPageChange,
  };
};

export default useGetProducts;
