"use client";

import React from "react";
import useGetCartCount from "@/hooks/useGetCartCount";
import Link from "next/link";
import { LiaShoppingBagSolid } from "react-icons/lia";

const CartCount = () => {
  const { data: count } = useGetCartCount();

  return (
    <Link
      href="/cart"
      className="flex items-center gap-1.5 text-zinc-200 hover:text-brand transition-colors py-1 group"
    >
      <div className="relative">
        <LiaShoppingBagSolid className="text-2xl sm:text-3xl text-zinc-200 group-hover:text-brand transition-colors" />
        {typeof count === "number" && count > 0 && (
          <div className="text-[11px] text-black font-bold absolute -top-1 -right-2 bg-brand rounded-full w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center shadow-sm">
            <span>{count}</span>
          </div>
        )}
      </div>
      <span className="text-xs sm:text-sm font-semibold hidden md:inline-block">
        Cart
      </span>
    </Link>
  );
};

export default CartCount;
