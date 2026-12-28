"use client";

import React, { useState } from "react";
import {
  Checkbox,
  Divider,
  Radio,
  RadioGroup,
  Skeleton,
} from "@nextui-org/react";
import {
  FiAlertCircle,
  FiChevronDown,
  FiLayers,
  FiRotateCcw,
  FiSearch,
  FiSliders,
} from "react-icons/fi";

export const CATALOG_SORT_OPTIONS = [
  { key: "relevance", label: "Relevance" },
  { key: "newest", label: "Newest" },
  { key: "price", label: "Price: Low to High" },
  { key: "price-desc", label: "Price: High to Low" },
  { key: "name", label: "Name" },
  { key: "oldest", label: "Oldest" },
] as const;

export type BrandItem = {
  id: string;
  name: string;
};

type FilterSidebarProps = {
  slug: string;
  sort: string;
  selectedBrands: string[];
  brands: BrandItem[];
  isBrandsLoading: boolean;
  hasFilterError: boolean;
  activeFilterCount: number;
  onUpdateParam: (key: string, value: string) => void;
  onResetFilters: () => void;
  className?: string;
};

type SectionProps = {
  title: string;
  defaultOpen?: boolean;
  badge?: number;
  children: React.ReactNode;
};

function FilterSection({
  title,
  defaultOpen = true,
  badge,
  children,
}: SectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="py-3.5">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between text-left group"
      >
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-200 group-hover:text-white transition-colors">
            {title}
          </span>
          {badge !== undefined && badge > 0 && (
            <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-brand/15 text-brand border border-brand/30">
              {badge}
            </span>
          )}
        </div>
        <FiChevronDown
          className={`text-zinc-400 text-sm transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && <div className="mt-3">{children}</div>}
    </div>
  );
}

export default function FilterSidebar({
  slug,
  sort,
  selectedBrands,
  brands,
  isBrandsLoading,
  hasFilterError,
  activeFilterCount,
  onUpdateParam,
  onResetFilters,
  className = "",
}: FilterSidebarProps) {
  const [brandSearch, setBrandSearch] = useState("");

  const filteredBrands = brandSearch.trim()
    ? brands.filter((b) =>
        b.name.toLowerCase().includes(brandSearch.trim().toLowerCase())
      )
    : brands;

  return (
    <aside
      className={`bg-zinc-900/70 border border-zinc-800/90 rounded-2xl p-4 sm:p-5 text-zinc-200 ${className}`}
    >
      {/* Sidebar Header */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <FiSliders className="text-brand text-base" />
          <h2 className="text-sm font-bold text-white tracking-tight">
            Filters &amp; Sort
          </h2>
          {activeFilterCount > 0 && (
            <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-brand/15 text-brand border border-brand/30">
              {activeFilterCount}
            </span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onResetFilters}
            className="flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-light transition-colors"
          >
            <FiRotateCcw className="text-xs" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {hasFilterError && (
        <div
          role="alert"
          className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
        >
          <FiAlertCircle className="flex-shrink-0 text-sm" />
          <span>Could not load catalog filters.</span>
        </div>
      )}

      {/* 1. Brands (dynamic per selected category) */}
      <FilterSection title="Brands" badge={selectedBrands.length}>
        {!slug ? (
          <div className="flex items-start gap-2 rounded-xl bg-zinc-950/70 border border-zinc-800/80 px-3 py-2.5 text-xs text-zinc-400">
            <FiLayers className="text-brand text-sm flex-shrink-0 mt-0.5" />
            <span>Select a category above to view and filter by brands.</span>
          </div>
        ) : isBrandsLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-6 w-full rounded-lg bg-zinc-800" />
            ))}
          </div>
        ) : brands.length === 0 ? (
          <p className="text-xs text-zinc-500 py-1">
            No brands available for this category.
          </p>
        ) : (
          <div className="space-y-2.5">
            {brands.length > 6 && (
              <div className="relative">
                <FiSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500 text-xs" />
                <input
                  type="text"
                  value={brandSearch}
                  onChange={(e) => setBrandSearch(e.target.value)}
                  placeholder="Find a brand..."
                  className="w-full pl-7 pr-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-brand/70 outline-none text-xs text-white placeholder-zinc-500"
                />
              </div>
            )}

            <div className="space-y-2 max-h-56 overflow-y-auto scrollbar-hide">
              {filteredBrands.map((brand) => {
                const checked = selectedBrands.includes(brand.id);
                return (
                  <div key={brand.id} className="flex items-center">
                    <Checkbox
                      isSelected={checked}
                      onValueChange={() => onUpdateParam("brand", brand.id)}
                      size="sm"
                      color="success"
                      classNames={{
                        label: "text-xs text-zinc-300",
                        wrapper:
                          "after:bg-brand after:text-black group-data-[selected=true]:border-brand",
                      }}
                    >
                      {brand.name}
                    </Checkbox>
                  </div>
                );
              })}

              {filteredBrands.length === 0 && (
                <p className="text-xs text-zinc-500">
                  No matching brands found.
                </p>
              )}
            </div>
          </div>
        )}
      </FilterSection>

      <Divider className="bg-zinc-800/80" />

      {/* 2. Sort By */}
      <FilterSection title="Sort By">
        <RadioGroup
          value={sort}
          onValueChange={(value) => onUpdateParam("sort", value)}
          size="sm"
          color="success"
          classNames={{
            wrapper: "gap-2",
          }}
        >
          {CATALOG_SORT_OPTIONS.map((opt) => (
            <Radio
              key={opt.key}
              value={opt.key}
              classNames={{
                label: "text-xs text-zinc-300",
                wrapper: "group-data-[selected=true]:border-brand",
                control: "bg-brand",
              }}
            >
              {opt.label}
            </Radio>
          ))}
        </RadioGroup>
      </FilterSection>
    </aside>
  );
}
