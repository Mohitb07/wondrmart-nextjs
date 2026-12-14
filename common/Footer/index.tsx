"use client";

import React from "react";
import Link from "next/link";
import Container from "@/common/Container";
import { useAuth } from "@/context/AuthContext";
import { useCategories } from "@/hooks/useCatalog";
import {
  FiPackage,
  FiShield,
  FiCreditCard,
  FiHeadphones,
} from "react-icons/fi";

const VALUE_CARDS = [
  {
    icon: <FiPackage className="text-xl sm:text-2xl text-brand" />,
    title: "Fast & Free Delivery",
    subtitle: "On eligible orders across India",
  },
  {
    icon: <FiCreditCard className="text-xl sm:text-2xl text-brand" />,
    title: "Flexible Payments",
    subtitle: "Cards & Cash on Delivery",
  },
  {
    icon: <FiShield className="text-xl sm:text-2xl text-brand" />,
    title: "Quality Assured",
    subtitle: "Verified products & easy returns",
  },
  {
    icon: <FiHeadphones className="text-xl sm:text-2xl text-brand" />,
    title: "24/7 Support",
    subtitle: "Dedicated help for your orders",
  },
];

const SHOP_LINKS = [
  { label: "Hot Deals", href: "/" },
  { label: "All Products", href: "/products" },
  { label: "Shopping Cart", href: "/cart" },
  { label: "Checkout", href: "/checkout" },
];

const GUEST_ACCOUNT_LINKS = [
  { label: "Sign In", href: "/auth/signin" },
  { label: "Create Account", href: "/auth/signup" },
];

export default function Footer() {
  const { user, loading } = useAuth();
  const { data: categories = [] } = useCategories();
  const featuredCategories = categories.slice(0, 6);
  const accountLinks = [
    ...(!loading && !user ? GUEST_ACCOUNT_LINKS : []),
    { label: "Admin Portal", href: "/admin/login" },
  ];

  return (
    <footer className="w-full bg-zinc-950 border-t border-zinc-900 text-zinc-300 pt-12 pb-8 mt-16">
      <Container>
        {/* Top Value Proposition Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {VALUE_CARDS.map((card) => (
            <div
              key={card.title}
              className="bg-zinc-900/90 hover:bg-zinc-900 border border-zinc-800/90 hover:border-zinc-700/90 rounded-2xl p-5 flex items-center gap-4 transition-all duration-200 shadow-md group"
            >
              <div className="w-12 h-12 rounded-xl bg-brand/10 border border-brand/25 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                {card.icon}
              </div>
              <div className="min-w-0">
                <h4 className="text-sm sm:text-base font-bold text-white tracking-tight truncate">
                  {card.title}
                </h4>
                <p className="text-xs text-zinc-400 font-medium mt-0.5 truncate">
                  {card.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-zinc-800/80">
          {/* Column 1: Brand Summary */}
          <div className="space-y-3">
            <Link href="/" className="inline-block">
              <span className="font-extrabold text-xl tracking-tight text-white">
                wondr<span className="text-brand">Mart</span>
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-xs">
              Your one-stop online marketplace for curated electronics, fashion,
              home essentials, and everyday deals.
            </p>
          </div>

          {/* Column 2: Shop */}
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider mb-4">
              Shop
            </h3>
            <ul className="space-y-2.5">
              {SHOP_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-xs sm:text-sm text-zinc-400 hover:text-brand transition-colors inline-block"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Categories */}
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider mb-4">
              Categories
            </h3>
            <ul className="space-y-2.5">
              {featuredCategories.length > 0 ? (
                featuredCategories.map((category) => (
                  <li key={category.slug}>
                    <Link
                      href={`/products?category=${encodeURIComponent(category.slug)}`}
                      className="text-xs sm:text-sm text-zinc-400 hover:text-brand transition-colors inline-block"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))
              ) : (
                <li>
                  <Link
                    href="/products"
                    className="text-xs sm:text-sm text-zinc-400 hover:text-brand transition-colors inline-block"
                  >
                    Browse All Categories
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Column 4: Account */}
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider mb-4">
              Account
            </h3>
            <ul className="space-y-2.5">
              {accountLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-xs sm:text-sm text-zinc-400 hover:text-brand transition-colors inline-block"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} wondrMart. All Rights Reserved.</p>
          <p className="text-zinc-500">Shop smarter, save bigger.</p>
        </div>
      </Container>
    </footer>
  );
}
