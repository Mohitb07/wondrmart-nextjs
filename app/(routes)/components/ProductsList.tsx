"use client";

import useGetCart from "@/hooks/useGetCart";
import useGetProducts from "@/hooks/useGetProducts";
import useGetProductsCount from "@/hooks/useGetProductsCount";
import { useWishlistStatus } from "@/hooks/useWishlist";
import NotFoundSVG from "@/public/not-found.svg";
import { CartItem } from "@/types";
import { Pagination, Skeleton, Spinner } from "@nextui-org/react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import ProductCard from "./ProductCard";

const LIMIT = 12;

type ProductsListProps = {
  maxItems?: number;
  showPagination?: boolean;
  ignoreUrlFilters?: boolean;
};

export default function ProductsList({
  maxItems,
  showPagination = true,
  ignoreUrlFilters = false,
}: ProductsListProps) {
  const searchParams = useSearchParams();
  const categorySlug = ignoreUrlFilters
    ? undefined
    : searchParams.get("category") || undefined;
  const brandIds = ignoreUrlFilters ? [] : searchParams.getAll("brand");
  const query = ignoreUrlFilters ? "" : searchParams.get("q") || "";
  const sortby = ignoreUrlFilters
    ? "newest"
    : searchParams.get("sort") || "newest";
  const page = ignoreUrlFilters ? "1" : searchParams.get("page") || "1";

  const {
    data: products,
    isLoading: isProductsLoading,
    isError: isProductsError,
    error: productsError,
    isPreviousData,
    onPageChange,
  } = useGetProducts(query, page, sortby, categorySlug, brandIds, maxItems);

  const { data: productsCount, isLoading: isCountLoading } =
    useGetProductsCount(query, categorySlug, brandIds, showPagination);

  const { data: cart, isInitialLoading: isCartLoading } = useGetCart();

  const displayedProducts =
    typeof maxItems === "number" && products
      ? products.slice(0, maxItems)
      : products;
  const { data: wishlistStatus } = useWishlistStatus(
    displayedProducts?.map((product) => product.product_id) ?? []
  );

  if (isProductsError) throw productsError;

  const cartItems = mapCartItems(cart?.cart_items || []);
  const totalPages = calculateTotalPages(productsCount?.count || 0);

  return (
    <div>
      {!!query.trim() &&
        !isProductsLoading &&
        !!displayedProducts?.length && (
          <p className="text-sm font-medium text-slate-400 mb-4">
            Showing{" "}
            <span className="font-semibold text-white">
              {productsCount?.count ?? displayedProducts.length}
            </span>{" "}
            {(productsCount?.count ?? displayedProducts.length) === 1
              ? "result"
              : "results"}{" "}
            for &quot;
            <span className="font-semibold text-white">{query}</span>&quot;
          </p>
        )}
      <div className={`${isPreviousData && "opacity-60"} products-grid`}>
        {!isProductsLoading &&
          displayedProducts?.map((product) => (
            <ProductCard
              key={product.product_id}
              id={product.product_id}
              image_url={product.image_url}
              isInCartLoading={isCartLoading || !!cart?.pending_payment}
              isLoading={false}
              name={product.name}
              price={product.price}
              productId={product.product_id}
              cartQty={cartItems[product.product_id] || "0"}
              cartId={cart?.cart_id}
              wishlistSaved={!!wishlistStatus?.[product.product_id]?.length}
            />
          ))}
      </div>

      {isProductsLoading && (
        <div className="flex justify-center items-center h-[360px]">
          <Spinner label="Loading..." color="primary" />
        </div>
      )}
      {!displayedProducts?.length && !isProductsLoading && (
        <div className="flex justify-center items-center h-[360px] flex-col">
          <Image
            src={NotFoundSVG}
            width={0}
            height={0}
            sizes="100vw"
            style={{ width: "auto", height: "30%" }}
            alt="404"
            priority
          />
          <h2 className="text-2xl">
            {query ? `No product found for ${query}` : "No products found"}
          </h2>
        </div>
      )}
      {showPagination && (
        <div className="flex justify-center items-center my-4">
          {!!displayedProducts && displayedProducts.length > 0 && (
            <Skeleton isLoaded={!isProductsLoading && !isCountLoading}>
              <Pagination
                isCompact
                showControls
                total={totalPages}
                page={Number(page) || 1}
                onChange={onPageChange}
              />
            </Skeleton>
          )}
        </div>
      )}
    </div>
  );
}

function mapCartItems(cartItems: CartItem[]) {
  return cartItems.reduce((acc, item) => {
    acc[item.product_id] = item.quantity.toString();
    return acc;
  }, {} as Record<string, string>);
}

function calculateTotalPages(count: number) {
  return Math.ceil(count / LIMIT);
}
