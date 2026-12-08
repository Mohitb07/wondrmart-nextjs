"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import Container from "@/common/Container";

import Iphone18Banner from "@/public/images/iphone-18-pro.webp";
import AppleWatchBanner from "@/public/images/apple-watch.jpg";
import DesktopBanner from "@/public/images/banner-desktop.png";
import NikeBanner from "@/public/images/nike.webp";

const CAROUSEL_SLIDES = [
  {
    id: "iphone-18-pro",
    title: "iPhone 18 Pro",
    tagline: "Biggest Upgrade Yet",
    price: "From $ 50,769*",
    image: Iphone18Banner,
    href: "/products?q=iphone",
    alt: "iPhone 18 Pro - Biggest Upgrade Yet",
    badge: "🔥 New Launch Deal",
    cta: "Shop Now",
  },
  {
    id: "apple-watch",
    title: "Apple Watch Series",
    tagline: "Precision, Health & Fitness Tracking",
    price: "From $ 29,999*",
    image: AppleWatchBanner,
    href: "/products?q=watch",
    alt: "Apple Watch Series Deals",
    badge: "⚡ Flat 25% Off",
    cta: "Explore Watches",
  },
  {
    id: "iphone-17-pro",
    title: "iPhone 17 Pro",
    tagline: "Titanium Power. Pro Performance.",
    price: "Exclusive Deals",
    image: DesktopBanner,
    href: "/products?q=iphone",
    alt: "iPhone 17 Pro Deals",
    badge: "✨ Special Festival Offer",
    cta: "View Offers",
  },
];

export default function HeroSection() {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto-advance carousel every 5.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % CAROUSEL_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const slide = CAROUSEL_SLIDES[currentSlide];

  return (
    <section className="w-full py-4 sm:py-6 bg-zinc-950">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 items-stretch">
          {/* ========================================================== */}
          {/* LEFT: MAIN PROMO CAROUSEL (Uses Images from public/images) */}
          {/* ========================================================== */}
          <div className="lg:col-span-8 flex flex-col justify-between">
            <div className="relative w-full h-full min-h-[300px] sm:min-h-[380px] md:min-h-[420px] lg:min-h-[440px] rounded-3xl overflow-hidden bg-black shadow-2xl border border-zinc-800/80 group">
              <Link
                href={slide.href}
                className="relative block w-full h-full min-h-[300px] sm:min-h-[380px] md:min-h-[420px] lg:min-h-[440px]"
              >
                {/* Real High-Resolution Banner Image */}
                <Image
                  src={slide.image}
                  alt={slide.alt}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 68vw"
                  className="object-cover object-center transition-all duration-700 group-hover:scale-[1.02]"
                />

                {/* Subtle Cinematic Vignette for Ambient Contrast */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                {/* Interactive Overlay Details */}
                <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between flex-wrap gap-3 z-10 pointer-events-none">
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-black/70 text-brand-light border border-brand/40 backdrop-blur-md shadow-md">
                      {slide.badge}
                    </span>
                    <h3 className="text-xl sm:text-2xl md:text-3xl font-black text-white drop-shadow-md">
                      {slide.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-300 font-medium drop-shadow-sm">
                      {slide.tagline} •{" "}
                      <span className="text-white font-bold">
                        {slide.price}
                      </span>
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white hover:bg-white/80 text-black text-xs sm:text-sm font-extrabold shadow-xl hover:scale-105 active:scale-95 transition-all">
                    {slide.cta} →
                  </span>
                </div>
              </Link>
            </div>

            {/* Slider Pagination Indicator Dots */}
            <div className="flex items-center justify-center gap-2 mt-4">
              {CAROUSEL_SLIDES.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setCurrentSlide(index)}
                  aria-label={`Go to banner slide ${index + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    currentSlide === index
                      ? "w-8 bg-white shadow-md shadow-white/20"
                      : "w-2.5 bg-zinc-700 hover:bg-zinc-500"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* ========================================================== */}
          {/* RIGHT: NIKE PROMO BANNER (Uses public/images/nike.webp)    */}
          {/* ========================================================== */}
          <div className="lg:col-span-4 flex flex-col justify-between">
            <div className="relative w-full h-full min-h-[300px] sm:min-h-[380px] md:min-h-[420px] lg:min-h-[440px] rounded-3xl overflow-hidden bg-[#781119] shadow-2xl border border-red-900/40 group transition-all duration-300 hover:scale-[1.01]">
              <Link
                href="/products?q=nike"
                className="relative block w-full h-full min-h-[300px] sm:min-h-[380px] md:min-h-[420px] lg:min-h-[440px]"
              >
                {/* Real High-Resolution Nike Air Jordan Banner */}
                <Image
                  src={NikeBanner}
                  alt="Nike Air Jordan 1 Promo"
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 32vw"
                  className="object-cover object-center transition-all duration-700 group-hover:scale-105"
                />

                {/* Subtle Ambient Hover Glow */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
              </Link>
            </div>

            {/* Matching spacer so the right side aligns with the carousel dots on the left */}
            <div className="h-6 mt-4 hidden lg:block" />
          </div>
        </div>
      </Container>
    </section>
  );
}
