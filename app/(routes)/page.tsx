import React, { Suspense } from "react";
import Container from "@/common/Container";
import Link from "next/link";
import { FiChevronRight } from "react-icons/fi";
import ProductsList from "./components/ProductsList";
import HeroSection from "./components/HeroSection";
import CategorySection from "./components/CategorySection";
import type { Metadata } from "next";
import { siteConfig } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Hot Deals Online | wondrMart",
  description:
    "Shop the hottest deals on electronics, fashion, home essentials, and more at wondrMart. Fast shipping, easy returns, and unbeatable prices every day.",
  keywords: [
    "online shopping",
    "hot deals",
    "electronics",
    "fashion deals",
    "home essentials",
    "wondrmart",
    "best prices online",
  ],
  alternates: {
    canonical: siteConfig.url,
  },
  openGraph: {
    title: "wondrMart — Hot Deals Online",
    description:
      "Discover unbeatable deals on electronics, fashion, and more at wondrMart. Shop smarter, save bigger.",
    url: siteConfig.url,
    siteName: siteConfig.name,
    images: [
      {
        url: `${siteConfig.url}/images/og-image.png`,
        width: 1200,
        height: 630,
        alt: "wondrMart — Hot Deals Online",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "wondrMart — Hot Deals Online",
    description:
      "Shop the hottest deals on electronics, fashion, and home essentials at wondrMart.",
    images: [`${siteConfig.url}/images/og-image.png`],
  },
};

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteConfig.url}/#website`,
        url: siteConfig.url,
        name: siteConfig.name,
        description: siteConfig.description,
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${siteConfig.url}/products?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        "@id": `${siteConfig.url}/#organization`,
        name: siteConfig.name,
        url: siteConfig.url,
        logo: {
          "@type": "ImageObject",
          url: `${siteConfig.url}/logo.png`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HeroSection />
      <CategorySection />
      <section className="w-full py-4 sm:py-6 bg-zinc-950">
        <Container>
          <main className="space-y-6 py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white tracking-tight">
                  Hot Deals
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-brand/15 text-brand border border-brand/30">
                  Limited Picks
                </span>
              </div>

              <Link
                href="/products"
                className="text-sm text-zinc-400 hover:text-white font-medium flex items-center gap-0.5 transition-colors"
              >
                View All <FiChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <Suspense
              fallback={
                <div className="flex justify-center items-center h-[360px]">
                  <div className="w-7 h-7 rounded-full border-2 border-brand border-t-transparent animate-spin" />
                </div>
              }
            >
              <ProductsList
                maxItems={6}
                showPagination={false}
                ignoreUrlFilters
              />
            </Suspense>
          </main>
        </Container>
      </section>
    </>
  );
}
