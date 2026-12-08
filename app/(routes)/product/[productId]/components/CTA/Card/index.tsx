"use client";

import useAddToCart from "@/hooks/useAddToCart";
import useUpdateQuantity from "@/hooks/useUpdateQty";
import useGetCart from "@/hooks/useGetCart";
import { CartType } from "@/types";
import { Button } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { FiArrowRight, FiMinus, FiPlus, FiShoppingCart } from "react-icons/fi";

type CardCTAProps = {
  cartQty: string;
  productId: string;
  price: string;
  cartId?: string;
};

const CardCTA: React.FC<CardCTAProps> = ({ productId, price, cartId }) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { data: cart } = useGetCart();
  const { mutateAsync, isLoading: isAdding } = useAddToCart();
  const { mutate: updateQuantity, isLoading: isUpdatingQty } = useUpdateQuantity();
  const [isBuyingNow, setIsBuyingNow] = useState(false);

  const cartQty =
    cart?.cart_items?.find((item) => item.product_id === productId)?.quantity ||
    "0";
  const formattedCartQty = Number(cartQty) || 0;

  const handleAddToCart = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await mutateAsync({ id: productId, price });
    } catch {
      // Redirect or error toast handled in useAddToCart
    }
  };

  const onQuantityChange = (qty: number) => {
    updateQuantity({
      product_id: productId,
      unit_amount: price,
      quantity: qty.toString(),
      cart_id: cartId || cart?.cart_id,
    });
  };

  const onAddQty = () => {
    if (formattedCartQty >= 4) {
      toast("You can only add up to 4 items", {
        icon: "👏",
        duration: 3000,
        style: {
          borderRadius: "10px",
          background: "#18181b",
          color: "#fff",
        },
      });
      return;
    }

    const newQty = formattedCartQty + 1;
    queryClient.setQueryData(["cartItems"], (oldCart: CartType | undefined) => {
      if (!oldCart) return oldCart;
      const updatedCart = structuredClone(oldCart);
      const item = updatedCart.cart_items.find(
        (i) => i.product_id === productId
      );
      if (item) {
        item.quantity = String(newQty);
      }
      return updatedCart;
    });

    onQuantityChange(newQty);
  };

  const onRemoveQty = () => {
    if (formattedCartQty <= 0) return;
    const newQty = formattedCartQty - 1;
    onQuantityChange(newQty);
  };

  const onBuyNow = async () => {
    if (formattedCartQty > 0) {
      router.push("/cart");
      return;
    }

    try {
      setIsBuyingNow(true);
      await mutateAsync({ id: productId, price });
      router.push("/cart");
    } catch {
      // Redirect or error toast handled in useAddToCart
    } finally {
      setIsBuyingNow(false);
    }
  };

  return (
    <div className="space-y-3">
      {formattedCartQty > 0 ? (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Quantity Stepper Pill */}
          <div className="flex items-center justify-between gap-4 px-2 py-1.5 rounded-full bg-zinc-900 border border-zinc-700 sm:min-w-[160px]">
            <button
              type="button"
              onClick={onRemoveQty}
              disabled={isUpdatingQty}
              aria-label="Decrease quantity"
              className="w-8 h-8 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center transition-colors disabled:opacity-40"
            >
              <FiMinus className="text-sm" />
            </button>

            <div className="text-center leading-tight">
              <span className="text-sm font-bold text-white block">
                {formattedCartQty}
              </span>
              <span className="text-[10px] text-brand font-semibold block">
                In Cart
              </span>
            </div>

            <button
              type="button"
              onClick={onAddQty}
              disabled={isUpdatingQty}
              aria-label="Increase quantity"
              className="w-8 h-8 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center transition-colors disabled:opacity-40"
            >
              <FiPlus className="text-sm" />
            </button>
          </div>

          {/* Go to Cart / Buy Now */}
          <Button
            onClick={onBuyNow}
            isLoading={isBuyingNow}
            size="lg"
            className="flex-1 rounded-full bg-brand hover:bg-brand-light text-black font-bold text-sm shadow-lg"
            endContent={<FiArrowRight className="text-base" />}
          >
            Proceed to Cart
          </Button>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-stretch gap-3">
          <form onSubmit={handleAddToCart} className="flex-1">
            <Button
              type="submit"
              fullWidth
              size="lg"
              isLoading={isAdding}
              isDisabled={isAdding || isBuyingNow}
              variant="bordered"
              className="rounded-full border-zinc-700 hover:border-white bg-zinc-900/80 text-white font-semibold text-sm transition-colors"
              startContent={
                !isAdding ? <FiShoppingCart className="text-base" /> : undefined
              }
            >
              Add to Cart
            </Button>
          </form>

          <Button
            onClick={onBuyNow}
            size="lg"
            isLoading={isBuyingNow}
            isDisabled={isAdding || isBuyingNow}
            className="flex-1 rounded-full bg-brand hover:bg-brand-light text-black font-bold text-sm shadow-lg transition-colors"
          >
            Buy Now
          </Button>
        </div>
      )}
    </div>
  );
};

export default CardCTA;
