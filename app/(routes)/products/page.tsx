import React, { Suspense } from "react";
import type { Metadata } from "next";
import Container from "@/common/Container";
import ProductsLoader from "../components/ProductsLoader";
import ProductsCatalog from "./components/ProductsCatalog";

export const metadata: Metadata = {
  title: "Browse Products by Category",
  description:
    "Explore electronics, fashion, sneakers, gaming, beauty, home essentials & more with category-specific filters and sorting on wondrMart.",
};

function CatalogPlaceholder() {
  return (
    <div className="min-h-screen bg-zinc-950 pb-12">
      <div className="border-b border-zinc-900">
        <Container styles="py-5 sm:py-6">
          <div aria-hidden="true" className="space-y-4 motion-safe:animate-pulse">
            <div className="h-4 w-28 rounded bg-zinc-800" />
            <div className="h-8 w-52 rounded bg-zinc-800" />
            <div className="flex gap-2 overflow-hidden">
              {Array.from({ length: 7 }, (_, i) => (
                <div key={i} className="h-7 w-24 shrink-0 rounded-full bg-zinc-800" />
              ))}
            </div>
          </div>
        </Container>
      </div>
      <Container styles="pt-6">
        <div className="flex items-start gap-6">
          <div aria-hidden="true" className="hidden h-80 w-[280px] rounded-xl bg-zinc-900 lg:block xl:w-[300px]" />
          <div className="min-w-0 flex-1 space-y-4">
            <div aria-hidden="true" className="h-16 rounded-2xl bg-zinc-900" />
            <ProductsLoader />
          </div>
        </div>
      </Container>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<CatalogPlaceholder />}>
      <ProductsCatalog />
    </Suspense>
  );
}
