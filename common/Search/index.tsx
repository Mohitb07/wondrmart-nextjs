"use client";

import React, { useEffect, useState } from "react";
import { BsSearch } from "react-icons/bs";
import { FiX } from "react-icons/fi";
import { HiSparkles } from "react-icons/hi2";
import { debounce } from "@/lib/format";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SEARCH_FIELD_CUSTOM_PLACEHOLDERS } from "@/constants/search";

interface SearchProps {
  className?: string;
}

const Search: React.FC<SearchProps> = ({ className = "" }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [animState, setAnimState] = useState<"idle" | "exit" | "enter-prepare">(
    "idle",
  );
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [isFocused, setIsFocused] = useState(false);

  // Synchronize internal state whenever URL search param changes
  useEffect(() => {
    const currentQ = searchParams.get("q") || "";
    setSearch(currentQ);
  }, [searchParams]);

  // Animated placeholder cycling
  useEffect(() => {
    const interval = setInterval(() => {
      setAnimState("exit");

      setTimeout(() => {
        setPlaceholderIndex(
          (prev) => (prev + 1) % SEARCH_FIELD_CUSTOM_PLACEHOLDERS.length,
        );
        setAnimState("enter-prepare");

        setTimeout(() => {
          setAnimState("idle");
        }, 30);
      }, 300);
    }, 3500);

    return () => clearInterval(interval);
  }, []);

  const debouncedSearch = React.useMemo(
    () =>
      debounce((query: string) => {
        if (pathname === "/products") {
          const params = new URLSearchParams(window.location.search);
          if (!query.length) {
            params.delete("q");
          } else {
            params.set("q", query);
          }
          params.delete("page");
          const qs = params.toString();
          router.push(qs ? `/products?${qs}` : "/products", { scroll: false });
        } else if (pathname === "/" && query.trim().length > 0) {
          router.push(`/products?q=${encodeURIComponent(query.trim())}`);
        }
      }, 300),
    [pathname, router],
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearch(val);
    debouncedSearch(val);
  };

  const handleClear = () => {
    setSearch("");
    if (pathname === "/products") {
      const params = new URLSearchParams(window.location.search);
      params.delete("q");
      params.delete("page");
      const qs = params.toString();
      router.push(qs ? `/products?${qs}` : "/products", { scroll: false });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pathname === "/products") {
      const params = new URLSearchParams(window.location.search);
      if (!search.trim()) {
        params.delete("q");
      } else {
        params.set("q", search.trim());
      }
      params.delete("page");
      const qs = params.toString();
      router.push(qs ? `/products?${qs}` : "/products", { scroll: false });
    } else if (search.trim()) {
      router.push(`/products?q=${encodeURIComponent(search.trim())}`);
    } else {
      router.push("/products");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      handleClear();
      (e.target as HTMLInputElement).blur();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`w-full flex items-center relative ${className}`}
    >
      <div
        role="searchbox"
        tabIndex={0}
        className={`flex items-center w-full bg-zinc-900/90 backdrop-blur-md rounded-full pl-3.5 pr-1.5 py-1.5 border transition-all duration-200 ${
          isFocused
            ? "border-gray-700 ring-2 ring-gray-700/20 bg-zinc-900"
            : "border-zinc-700/80 hover:border-zinc-600"
        }`}
      >
        {/* Left Sparkle / AI Icon matching reference */}
        {/* <HiSparkles className="text-amber-400 text-lg flex-shrink-0 mr-2 animate-pulse" /> */}

        <div className="relative flex-1 flex items-center min-w-0">
          {/* Animated placeholder overlay when input is empty */}
          {!search && (
            <div className="absolute left-0 pointer-events-none text-zinc-400 text-xs sm:text-sm overflow-hidden h-6 flex items-center select-none truncate">
              <span
                className={`transform inline-block ${
                  animState === "exit"
                    ? "-translate-y-3 opacity-0 transition-all duration-300 ease-in"
                    : animState === "enter-prepare"
                      ? "translate-y-3 opacity-0 transition-none"
                      : "translate-y-0 opacity-100 transition-all duration-300 ease-out"
                }`}
              >
                Search for {SEARCH_FIELD_CUSTOM_PLACEHOLDERS[placeholderIndex]}
              </span>
            </div>
          )}

          <input
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            value={search}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            type="text"
            aria-label="Search products"
            className="w-full bg-transparent outline-none text-xs sm:text-sm text-zinc-100 placeholder-transparent"
          />
        </div>

        {/* Clear search icon button */}
        {!!search && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="p-1 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors mr-1 flex-shrink-0"
          >
            <FiX className="text-sm" />
          </button>
        )}

        {/* Circular Action Search Button (matches reference image) */}
        <button
          type="submit"
          aria-label="Search"
          className="w-8 h-8 rounded-full bg-white hover:bg-white/60 text-black flex items-center justify-center transition-all flex-shrink-0 shadow-sm active:scale-95"
        >
          <BsSearch className="text-xs" />
        </button>
      </div>
    </form>
  );
};

export default Search;
