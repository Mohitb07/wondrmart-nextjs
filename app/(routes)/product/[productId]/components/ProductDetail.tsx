"use client";

import { getProduct } from "@/actions/getProduct";
import { cloudinaryImage } from "@/services/cloudinary";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { notFound } from "next/navigation";
import React from "react";
import { FiChevronRight } from "react-icons/fi";
import ImageGallery from "./ImageGallery";
import ProductInfo from "./ProductInfo";
import ReviewSummaryCard from "./ReviewSummaryCard";
import SimilarProducts from "./SimilarProducts";

type ProductDetailProps = {
  id: string;
};

const ProductDetail: React.FC<ProductDetailProps> = ({ id }) => {
  const {
    data: product,
    isError: isProductError,
    error: productError,
  } = useQuery({
    queryKey: ["product", id],
    queryFn: () => getProduct(id),
  });

  if (isProductError) throw productError;

  if (!product) {
    notFound();
  }

  const { name, description, price, image_url, product_id, createdAt } = product;

  const productImage = cloudinaryImage({
    imageUrl: image_url,
    height: 700,
    width: 700,
  });

  const thumbnailImage = cloudinaryImage({
    imageUrl: image_url,
    height: 160,
    width: 160,
  });

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-xs text-zinc-400 flex-wrap"
      >
        <Link href="/" className="hover:text-white transition-colors">
          Home
        </Link>
        <FiChevronRight className="text-zinc-600 flex-shrink-0" />
        <Link href="/products" className="hover:text-white transition-colors">
          Products
        </Link>
        <FiChevronRight className="text-zinc-600 flex-shrink-0" />
        <span className="text-brand font-semibold truncate max-w-[240px] sm:max-w-md">
          {name}
        </span>
      </nav>

      {/* Main 2-Column Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Sticky Product Image Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-20">
          <ImageGallery
            src={productImage}
            thumbnailSrc={thumbnailImage}
            alt={name}
          />
        </div>

        {/* Right: Title, Price, Actions & Collapsible Details */}
        <div className="lg:col-span-6">
          <ProductInfo
            description={description}
            price={price}
            productName={name}
            productId={product_id}
            createdAt={createdAt}
          />
        </div>
      </div>

      {/* AI-summarized public web reviews (cached in Postgres) */}
      <ReviewSummaryCard productId={product_id} />

      {/* Similar Products powered by stored pgvector embeddings */}
      <SimilarProducts productId={product_id} />
    </div>
  );
};

export default ProductDetail;
