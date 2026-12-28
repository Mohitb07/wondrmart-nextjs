"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Container from "@/common/Container";
import SideDrawer from "@/common/SideDrawer";
import { useBrands, useCategories } from "@/hooks/useCatalog";
import useGetProducts from "@/hooks/useGetProducts";
import { Button, Select, SelectItem, Skeleton } from "@nextui-org/react";
import {
  FiChevronRight,
  FiRotateCcw,
  FiSliders,
  FiX,
} from "react-icons/fi";
import ProductsList from "../../components/ProductsList";
import FilterSidebar, { CATALOG_SORT_OPTIONS } from "./FilterSidebar";

export default function ProductsCatalog() {
  const params = useSearchParams();
  const router = useRouter();

  const slug = params.get("category") || "";
  const selectedBrands = params.getAll("brand");
  const urlQuery = params.get("q") || "";
  const sort = params.get("sort") || (urlQuery.trim() ? "relevance" : "newest");
  const page = params.get("page") || "1";

  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const categories = useCategories();
  const brands = useBrands(slug);
  const productsQuery = useGetProducts(
    urlQuery,
    page,
    sort,
    slug || undefined,
    selectedBrands
  );

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    next.delete("page");
    if (key === "category") next.delete("brand");
    if (key === "brand") {
      const selected = next.getAll(key);
      next.delete(key);
      for (const id of selected.filter((id) => id !== value)) {
        next.append(key, id);
      }
      if (!selected.includes(value)) next.append(key, value);
    } else if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    const qs = next.toString();
    router.push(qs ? `/products?${qs}` : "/products", { scroll: false });
  }

  function resetAllFilters() {
    router.push("/products", { scroll: false });
  }

  const categoryList = useMemo(
    () => categories.data ?? [],
    [categories.data]
  );
  const brandList = useMemo(() => brands.data ?? [], [brands.data]);

  const activeCategoryName =
    categoryList.find((c) => c.slug === slug)?.name || "All Products";

  // Active filter chips for quick removal
  const activeChips = useMemo(() => {
    const chips: { key: string; label: string; onRemove: () => void }[] = [];

    if (slug) {
      chips.push({
        key: `cat-${slug}`,
        label: `Category: ${activeCategoryName}`,
        onRemove: () => update("category", ""),
      });
    }

    selectedBrands.forEach((brandId) => {
      const brandName =
        brandList.find((b) => b.id === brandId)?.name || brandId;
      chips.push({
        key: `brand-${brandId}`,
        label: `Brand: ${brandName}`,
        onRemove: () => update("brand", brandId),
      });
    });

    if (urlQuery.trim()) {
      chips.push({
        key: `q-${urlQuery}`,
        label: `Search: "${urlQuery}"`,
        onRemove: () => update("q", ""),
      });
    }

    return chips;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, activeCategoryName, selectedBrands, brandList, urlQuery]);

  const activeFilterCount = activeChips.length;
  const hasFilterError = categories.isError || brands.isError;
  const totalCount = productsQuery.data?.totalCount;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 pb-12">
      {/* Top Category Header & Breadcrumbs */}
      <div className="border-b border-zinc-900 bg-zinc-950/90">
        <Container styles="py-5 sm:py-6">
          {/* Breadcrumbs */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-zinc-400 mb-3"
          >
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <FiChevronRight className="text-zinc-600" />
            <button
              type="button"
              onClick={() => update("category", "")}
              className="hover:text-white transition-colors"
            >
              Products
            </button>
            {slug && (
              <>
                <FiChevronRight className="text-zinc-600" />
                <span className="text-brand font-semibold">
                  {activeCategoryName}
                </span>
              </>
            )}
          </nav>

          {/* Title + Product Count */}
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {activeCategoryName}
              </h1>
              {typeof totalCount === "number" && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-zinc-900 border border-zinc-800 text-zinc-300">
                  {totalCount} {totalCount === 1 ? "product" : "products"}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1">
              Filter by category, brand, and sort order to find the best deals.
            </p>
          </div>

          {/* Horizontal Category Switcher Pills */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pt-5 pb-1">
            <button
              type="button"
              onClick={() => update("category", "")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all ${
                !slug
                  ? "bg-brand text-black border-brand shadow-sm"
                  : "bg-zinc-900/80 text-zinc-300 border-zinc-800 hover:border-zinc-600 hover:text-white"
              }`}
            >
              All Products
            </button>

            {categories.isLoading
              ? Array.from({ length: 6 }).map((_, idx) => (
                  <Skeleton
                    key={idx}
                    className="h-7 w-24 rounded-full bg-zinc-800 flex-shrink-0"
                  />
                ))
              : categoryList.map((cat) => {
                  const active = slug === cat.slug;
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() =>
                        update("category", active ? "" : cat.slug)
                      }
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all ${
                        active
                          ? "bg-brand text-black border-brand shadow-sm"
                          : "bg-zinc-900/80 text-zinc-300 border-zinc-800 hover:border-zinc-600 hover:text-white"
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
          </div>
        </Container>
      </div>

      {/* Main 2-Column Catalog Layout */}
      <Container styles="pt-6">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Left Sticky Sidebar (Desktop) */}
          <div className="hidden lg:block w-[280px] xl:w-[300px] flex-shrink-0 sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto scrollbar-hide">
            <FilterSidebar
              slug={slug}
              sort={sort}
              selectedBrands={selectedBrands}
              brands={brandList}
              isBrandsLoading={brands.isLoading}
              hasFilterError={hasFilterError}
              activeFilterCount={activeFilterCount}
              onUpdateParam={update}
              onResetFilters={resetAllFilters}
            />
          </div>

          {/* Right Product Listing Column */}
          <main className="flex-1 min-w-0 w-full space-y-4">
            {/* Results Toolbar */}
            <div className="bg-zinc-900/60 border border-zinc-800/90 rounded-2xl px-3.5 sm:px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-zinc-400">
                {typeof totalCount === "number" ? (
                  <>
                    <span className="font-semibold text-white">
                      {totalCount}
                    </span>{" "}
                    {totalCount === 1 ? "result" : "results"} in{" "}
                    <span className="font-semibold text-white">
                      {activeCategoryName}
                    </span>
                  </>
                ) : (
                  <span>Browsing {activeCategoryName}</span>
                )}
              </p>

              <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto">
                {/* Mobile Filter Drawer Trigger */}
                <Button
                  size="sm"
                  variant="bordered"
                  onClick={() => setIsMobileFilterOpen(true)}
                  className="lg:hidden flex-1 sm:flex-initial h-9 border-zinc-700 bg-zinc-950 text-zinc-200 font-semibold rounded-xl"
                  startContent={<FiSliders className="text-brand" />}
                >
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded-full bg-brand text-black font-bold">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>

                <Select
                  aria-label="Sort products"
                  size="sm"
                  selectedKeys={[sort]}
                  onChange={(e) => {
                    if (!e.target.value) return;
                    update("sort", e.target.value);
                  }}
                  className="flex-1 sm:flex-initial sm:w-48"
                  classNames={{
                    trigger:
                      "h-9 min-h-9 bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-zinc-200 rounded-xl",
                    value: "text-xs text-zinc-200",
                  }}
                >
                  {CATALOG_SORT_OPTIONS.map((opt) => (
                    <SelectItem key={opt.key} value={opt.key}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </Select>
              </div>
            </div>

            {/* Active Filter Chips */}
            {activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-zinc-500 font-medium">
                  Active filters:
                </span>
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-zinc-900 border border-zinc-700 hover:border-brand/60 text-zinc-200 transition-colors group"
                  >
                    <span>{chip.label}</span>
                    <FiX className="text-zinc-400 group-hover:text-brand text-xs" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-light px-2 py-1"
                >
                  <FiRotateCcw className="text-xs" />
                  <span>Clear all</span>
                </button>
              </div>
            )}

            {/* Real Backend Products Grid & Pagination */}
            <ProductsList />
          </main>
        </div>
      </Container>

      {/* Mobile Slide-Over Filter Drawer */}
      <SideDrawer
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        className="lg:hidden"
        title={
          <span className="text-sm font-bold text-white">
            Filter {activeCategoryName}
          </span>
        }
        footer={
          <Button
            fullWidth
            onClick={() => setIsMobileFilterOpen(false)}
            className="bg-brand hover:bg-brand-light text-black font-bold rounded-xl"
          >
            {typeof totalCount === "number"
              ? `Show ${totalCount} ${
                  totalCount === 1 ? "Result" : "Results"
                }`
              : "Apply Filters"}
          </Button>
        }
      >
        <FilterSidebar
          slug={slug}
          sort={sort}
          selectedBrands={selectedBrands}
          brands={brandList}
          isBrandsLoading={brands.isLoading}
          hasFilterError={hasFilterError}
          activeFilterCount={activeFilterCount}
          onUpdateParam={update}
          onResetFilters={resetAllFilters}
        />
      </SideDrawer>
    </div>
  );
}
