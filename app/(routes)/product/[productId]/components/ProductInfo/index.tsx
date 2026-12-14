"use client";

import { ProductWishlistButton } from "@/common/WishlistButton";

import useGetCart from "@/hooks/useGetCart";
import { formatPrice } from "@/lib/format";
import { renderDescriptionToHtml } from "@/lib/markdown";
import { Divider } from "@nextui-org/react";
import React, { useState } from "react";
import { FiCheckCircle, FiMinus, FiPlus } from "react-icons/fi";
import CardCTA from "../CTA/Card";
import ProductServices from "../Services";

type ProductInfoProps = {
  productName: string;
  price: string;
  description: string;
  productId: string;
  createdAt?: string;
};

type CollapsibleSectionProps = {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
};

function CollapsibleSection({
  title,
  defaultOpen = true,
  children,
}: CollapsibleSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-t border-zinc-800/90 py-5">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between text-left group"
      >
        <h2 className="text-base sm:text-lg font-bold text-white tracking-tight group-hover:text-brand transition-colors">
          {title}
        </h2>
        <span className="w-7 h-7 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-white transition-colors">
          {isOpen ? (
            <FiMinus className="text-xs" />
          ) : (
            <FiPlus className="text-xs" />
          )}
        </span>
      </button>

      {isOpen && <div className="mt-3.5">{children}</div>}
    </div>
  );
}

const ProductInfo: React.FC<ProductInfoProps> = ({
  productName,
  price,
  description,
  productId,
  createdAt,
}) => {
  const formattedDescription = renderDescriptionToHtml(description);
  const formattedPrice = formatPrice(Number(price));
  const { data: cart, isError: isCartError } = useGetCart();

  const userCart = cart?.cart_items || [];
  const cartItemsIds: Record<string, string> = {};
  if (!isCartError && !!cart) {
    userCart.forEach((item) => {
      cartItemsIds[item.product_id] = item.quantity.toString();
    });
  }

  const listedDate = createdAt
    ? new Date(createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  return (
    <div className="space-y-6">
      {/* Header: Availability Badge + Title */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-brand/10 text-brand border border-brand/25">
            <span className="w-1.5 h-1.5 rounded-full bg-brand" />
            In Stock
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
            <FiCheckCircle className="text-brand text-xs" />
            Verified Quality
          </span>
        </div>

        <div className="flex items-start justify-between gap-3">
          <h1 className="min-w-0 break-words text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
            {productName}
          </h1>
          <ProductWishlistButton key={productId} productId={productId} productName={productName} />
        </div>
      </div>

      <Divider className="bg-zinc-800/90" />

      {/* Price Block */}
      <div className="space-y-1">
        <div className="flex items-baseline gap-3 flex-wrap">
          <span className="text-3xl sm:text-4xl font-extrabold text-brand tracking-tight">
            {formattedPrice}
          </span>
          <span className="text-xs font-medium text-zinc-400">
            Inclusive of all taxes
          </span>
        </div>
        <p className="text-xs text-zinc-400">
          Free standard delivery available on this item
        </p>
      </div>

      {/* Primary Action Buttons (Add to Cart / Buy Now / Qty Stepper) */}
      <CardCTA
        cartQty={cartItemsIds[productId] || "0"}
        productId={productId}
        price={price}
        cartId={cart?.cart_id}
      />

      {/* Accordion Sections */}
      <div className="pt-2">
        <CollapsibleSection title="Description" defaultOpen>
          <div
            dangerouslySetInnerHTML={{ __html: formattedDescription }}
            className="text-zinc-300 text-sm sm:text-[15px] leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-2 [&_ul]:my-2.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-2 [&_li]:text-zinc-300 [&_strong]:text-white [&_h1]:text-white [&_h1]:font-bold [&_h1]:text-lg [&_h2]:text-white [&_h2]:font-bold [&_h2]:text-base [&_h3]:text-white [&_h3]:font-semibold [&_p]:mb-3 [&_a]:text-brand [&_a]:underline"
          />
        </CollapsibleSection>

        <CollapsibleSection title="Delivery & Guarantees" defaultOpen>
          <ProductServices />
        </CollapsibleSection>

        <CollapsibleSection title="Product Details" defaultOpen={false}>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-xs sm:text-sm">
            <div className="flex justify-between sm:justify-start sm:gap-4 py-1 border-b border-zinc-900">
              <dt className="text-zinc-500 font-medium min-w-[100px]">
                Product ID
              </dt>
              <dd className="text-zinc-200 font-mono text-xs truncate">
                {productId}
              </dd>
            </div>
            <div className="flex justify-between sm:justify-start sm:gap-4 py-1 border-b border-zinc-900">
              <dt className="text-zinc-500 font-medium min-w-[100px]">
                Availability
              </dt>
              <dd className="text-brand font-semibold">In Stock</dd>
            </div>
            <div className="flex justify-between sm:justify-start sm:gap-4 py-1 border-b border-zinc-900">
              <dt className="text-zinc-500 font-medium min-w-[100px]">
                Max Per Order
              </dt>
              <dd className="text-zinc-200">4 units</dd>
            </div>
            {listedDate && (
              <div className="flex justify-between sm:justify-start sm:gap-4 py-1 border-b border-zinc-900">
                <dt className="text-zinc-500 font-medium min-w-[100px]">
                  Listed On
                </dt>
                <dd className="text-zinc-200">{listedDate}</dd>
              </div>
            )}
          </dl>
        </CollapsibleSection>
      </div>
    </div>
  );
};

export default ProductInfo;
