"use client";

import { useRouter } from "next/navigation";
import { useRef, useCallback, useState, useEffect } from "react";
import { FiChevronRight, FiChevronLeft } from "react-icons/fi";
import Image from "next/image";
import Link from "next/link";
import { AdvancedImage } from "@cloudinary/react";
import { Skeleton } from "@nextui-org/react";
import Container from "@/common/Container";
import { useCategories } from "@/hooks/useCatalog";
import { cloudinaryImage } from "@/services/cloudinary";

const FALLBACK_ARTWORK = [
  {
    query: "electronics",
    img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop",
    bg: "bg-blue-950/60",
  },
  {
    query: "fashion",
    img: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=300&h=300&fit=crop&crop=faces",
    bg: "bg-pink-950/60",
  },
  {
    query: "luxury",
    img: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=300&h=300&fit=crop",
    bg: "bg-yellow-950/60",
  },
  {
    query: "home",
    img: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=300&h=300&fit=crop",
    bg: "bg-teal-950/60",
  },
  {
    query: "beauty",
    img: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=300&h=300&fit=crop",
    bg: "bg-rose-950/60",
  },
  {
    query: "groceries",
    img: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=300&h=300&fit=crop",
    bg: "bg-green-950/60",
  },
  {
    query: "shoes",
    img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=300&fit=crop",
    bg: "bg-indigo-950/60",
  },
  {
    query: "gaming",
    img: "https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?w=300&h=300&fit=crop",
    bg: "bg-purple-950/60",
  },
  {
    query: "watches",
    img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop",
    bg: "bg-zinc-800/60",
  },
];

function isDirectImageUrl(url: string) {
  return (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("/") ||
    url.startsWith("data:")
  );
}

function CategoryCircleImage({
  imageUrl,
  alt,
}: {
  imageUrl: string;
  alt: string;
}) {
  if (isDirectImageUrl(imageUrl)) {
    return (
      <Image
        src={imageUrl}
        alt={alt}
        fill
        className="object-cover transition-transform duration-300 group-hover/item:scale-110"
        sizes="(max-width: 640px) 80px, (max-width: 768px) 96px, (max-width: 1024px) 112px, 176px"
        unoptimized
      />
    );
  }

  return (
    <AdvancedImage
      cldImg={cloudinaryImage({ imageUrl, width: 320, height: 320 })}
      alt={alt}
      className="w-full h-full object-cover transition-transform duration-300 group-hover/item:scale-110"
    />
  );
}

export default function CategorySection() {
  const { data, isLoading } = useCategories();
  const CATEGORIES = (data || []).map((category) => {
    const fallback = FALLBACK_ARTWORK.find(
      (item) => item.query === category.slug
    );
    return {
      img:
        category.image_url?.trim() ||
        fallback?.img ||
        "/images/apple-watch.jpg",
      bg: fallback?.bg || "bg-zinc-900",
      label: category.name,
      query: category.slug,
    };
  });

  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement>(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 2);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 2);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    updateScrollState();

    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);

    const resizeObserver = new ResizeObserver(() => {
      updateScrollState();
    });
    resizeObserver.observe(el);

    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
      resizeObserver.disconnect();
    };
  }, [updateScrollState, CATEGORIES.length]);

  const handleCategoryClick = useCallback(
    (query: string) => {
      router.push(`/products?category=${encodeURIComponent(query)}`);
    },
    [router]
  );

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: dir === "right" ? 360 : -360,
      behavior: "smooth",
    });
    setTimeout(updateScrollState, 350);
  };

  return (
    <section className="w-full py-4 sm:py-6 bg-zinc-950">
      <Container>
        <div>
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              Explore Popular Categories
            </h2>
            <Link
              href="/products"
              className="text-sm text-zinc-400 hover:text-white font-medium flex items-center gap-0.5 transition-colors"
            >
              View All <FiChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Scroll wrapper */}
          <div className="relative group">
            {/* Left arrow */}
            {canScrollLeft && (
              <button
                onClick={() => scroll("left")}
                aria-label="Scroll left"
                className="absolute -left-2 top-[45%] -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700 shadow-xl flex items-center justify-center text-white hover:bg-zinc-700 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
              >
                <FiChevronLeft className="w-5 h-5" />
              </button>
            )}

            {/* Scrollable row */}
            <div
              ref={scrollRef}
              className="flex items-start gap-8 sm:gap-12 overflow-x-auto p-2 px-2"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {isLoading
                ? Array.from({ length: 7 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col items-center gap-3 flex-shrink-0"
                    >
                      <Skeleton className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 lg:w-36 lg:h-36 rounded-full bg-zinc-900" />
                      <Skeleton className="h-3.5 w-16 rounded-md bg-zinc-900" />
                    </div>
                  ))
                : CATEGORIES.map((cat) => (
                    <button
                      key={cat.query}
                      onClick={() => handleCategoryClick(cat.query)}
                      className="flex flex-col items-center gap-3 flex-shrink-0 group/item"
                      aria-label={`Browse ${cat.label}`}
                    >
                      {/* Circle */}
                      <div
                        className={`relative w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 lg:w-36 lg:h-36 rounded-full overflow-hidden ${cat.bg} border-2 transition-all duration-200 border-zinc-700 group-hover/item:border-brand group-hover/item:scale-105`}
                      >
                        <CategoryCircleImage
                          imageUrl={cat.img}
                          alt={cat.label}
                        />
                      </div>

                      {/* Label */}
                      <span className="text-xs sm:text-sm font-medium text-center leading-tight transition-colors px-1 text-zinc-400 group-hover/item:text-zinc-100 max-w-[110px] truncate">
                        {cat.label}
                      </span>
                    </button>
                  ))}
            </div>

            {/* Right arrow */}
            {canScrollRight && (
              <button
                onClick={() => scroll("right")}
                aria-label="Scroll right"
                className="absolute -right-2 top-[45%] -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700 shadow-xl flex items-center justify-center text-white hover:bg-zinc-700 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
              >
                <FiChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
