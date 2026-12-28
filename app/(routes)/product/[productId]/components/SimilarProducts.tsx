"use client";

import { getSimilarProducts } from "@/actions/getSimilarProducts";
import useGetCart from "@/hooks/useGetCart";
import { useWishlistStatus } from "@/hooks/useWishlist";
import { CartItem } from "@/types";
import { Skeleton } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import React from "react";
import ProductCard from "../../../components/ProductCard";

type SimilarProductsProps = {
  productId: string;
};

function mapCartItems(cartItems: CartItem[]) {
  return cartItems.reduce((acc, item) => {
    acc[item.product_id] = item.quantity.toString();
    return acc;
  }, {} as Record<string, string>);
}

const SimilarProducts: React.FC<SimilarProductsProps> = ({ productId }) => {
  const {
    data: products,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["similarProducts", productId],
    queryFn: () => getSimilarProducts(productId, 6),
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const { data: cart, isInitialLoading: isCartLoading } = useGetCart();
  const { data: wishlistStatus } = useWishlistStatus(
    products?.map((product) => product.product_id) ?? []
  );

  if (isError || (!isLoading && (!products || products.length === 0))) {
    return null;
  }

  const cartItems = mapCartItems(cart?.cart_items || []);

  return (
    <section
      aria-labelledby="similar-products-heading"
      className="pt-8 border-t border-zinc-800/80 space-y-5"
    >
      <div className="flex items-center justify-between gap-4">
        <h2
          id="similar-products-heading"
          className="text-xl sm:text-2xl font-bold text-white tracking-tight"
        >
          Similar Products
        </h2>
      </div>

      {isLoading ? (
        <div className="products-grid">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-72 rounded-2xl bg-zinc-900" />
          ))}
        </div>
      ) : (
        <div className="products-grid">
          {products?.map((product) => (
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
      )}
    </section>
  );
};

export default SimilarProducts;
