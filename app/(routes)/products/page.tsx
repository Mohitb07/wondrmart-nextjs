import React, { Suspense } from "react";
import type { Metadata } from "next";
import ProductsCatalog from "./components/ProductsCatalog";

export const metadata: Metadata = {
  title: "Browse Products by Category",
  description:
    "Explore electronics, fashion, sneakers, gaming, beauty, home essentials & more with category-specific filters and sorting on wondrMart.",
};

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-brand border-t-transparent animate-spin" />
          <p className="text-sm text-zinc-400">Loading catalog...</p>
        </div>
      }
    >
      <ProductsCatalog />
    </Suspense>
  );
}
