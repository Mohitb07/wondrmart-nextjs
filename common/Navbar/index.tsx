"use client";

import React, { useState } from "react";
import {
  Avatar,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  Skeleton,
} from "@nextui-org/react";
import NextLink from "next/link";
import { useAuth } from "@/context/AuthContext";
import { usePathname } from "next/navigation";
import CartCount from "./components/CartCount";
import DeliveryLocation from "./components/DeliveryLocation";
import { BrandLogo } from "./Logo";
import Container from "@/common/Container";
import Search from "@/common/Search";
import SideDrawer from "@/common/SideDrawer";
import { FiHeart, FiUser, FiMenu, FiX } from "react-icons/fi";

export default function StyledNavbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, loading: isLoading } = useAuth();
  const pathname = usePathname();

  const menuItems = [
    { name: "Top Deals", href: "/" },
    { name: "Categories", href: "/products" },
  ];

  return (
    <>
      <header className="w-full sticky top-0 z-50 bg-zinc-950/95 backdrop-blur-md">
        {/* ======================================================== */}
        {/* 1. TOP MAIN NAVBAR (Logo, Search, Location, Auth)        */}
        {/* ======================================================== */}
        <Container styles="h-16 flex items-center justify-between gap-4">
          {/* Left: Mobile Toggle & Brand Logo */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <button
              type="button"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              className="md:hidden text-zinc-300 hover:text-white p-1 rounded-lg focus:outline-none"
              onClick={() => setIsMenuOpen((prev) => !prev)}
            >
              {isMenuOpen ? (
                <FiX className="text-2xl" />
              ) : (
                <FiMenu className="text-2xl" />
              )}
            </button>
            <NextLink href="/" className="flex items-center gap-2">
              <BrandLogo />
              <span className="font-extrabold text-xl tracking-tight text-white transition-colors">
                wondr<span className="text-brand">Mart</span>
              </span>
            </NextLink>
          </div>

          {/* Center: Search Bar (as shown in reference navbar) */}
          <div className="hidden md:flex flex-1 max-w-xl lg:max-w-2xl mx-2">
            <Search />
          </div>

          {/* Right Actions: Location, Cart, Account */}
          <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0">
            {/* Delivery Location Pill */}
            <DeliveryLocation className="hidden lg:flex" />

            {/* Cart with Count & Label */}
            <CartCount />

            {/* User Account / Profile */}
            {isLoading ? (
              <Skeleton className="flex rounded-full w-8 h-8" />
            ) : user ? (
              <Dropdown placement="bottom-end">
                <DropdownTrigger>
                  <Avatar
                    isBordered
                    as="button"
                    className="transition-transform w-8 h-8"
                    color="primary"
                    name={user.username}
                    size="sm"
                    src={user.avatar}
                  />
                </DropdownTrigger>
                <DropdownMenu
                  aria-label="Profile Actions"
                  variant="flat"
                  className="text-zinc-200"
                >
                  <DropdownItem
                    key="profile-data"
                    className="h-14 gap-2 opacity-100 cursor-default"
                    textValue="Profile Data"
                  >
                    <p className="font-semibold text-xs text-zinc-400">
                      Signed in as
                    </p>
                    <p className="font-bold text-xs text-white truncate">
                      {user.email}
                    </p>
                  </DropdownItem>
                  <DropdownItem
                    key="profile"
                    as={NextLink}
                    href={`/user/${user.customer_id ?? user.id ?? ""}`}
                    textValue="Profile"
                  >
                    Profile
                  </DropdownItem>
                  <DropdownItem
                    key="cart"
                    as={NextLink}
                    href="/cart"
                    textValue="Cart"
                  >
                    Cart
                  </DropdownItem>
                  <DropdownItem
                    key="wishlist"
                    as={NextLink}
                    href={`/user/${user.customer_id ?? user.id ?? ""}/wishlist`}
                    textValue="Wishlist"
                  >
                    Wishlist
                  </DropdownItem>
                  <DropdownItem
                    key="orders"
                    as={NextLink}
                    href={`/user/${user.customer_id ?? user.id ?? ""}/orders`}
                    textValue="Orders"
                  >
                    Orders
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown>
            ) : (
              <NextLink
                href="/auth/signin"
                className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-zinc-200 hover:text-brand transition-colors py-1.5 px-2 rounded-xl hover:bg-zinc-900"
              >
                <FiUser className="text-base text-zinc-400" />
                <span>Sign In</span>
              </NextLink>
            )}
          </div>
        </Container>

        {/* Mobile Search Row (visible only on small screens) */}
        <Container styles="md:hidden pb-3">
          <Search />
        </Container>
      </header>

      {/* Mobile Left-to-Right Side Drawer */}
      <SideDrawer
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        className="md:hidden"
        title={
          <NextLink
            href="/"
            onClick={() => setIsMenuOpen(false)}
            className="flex items-center gap-2"
          >
            <BrandLogo />
            <span className="font-extrabold text-lg tracking-tight text-white">
              wondr<span className="text-brand">Mart</span>
            </span>
          </NextLink>
        }
        footer={
          !user ? (
            <div className="flex gap-2.5">
              <NextLink
                href="/auth/signin"
                onClick={() => setIsMenuOpen(false)}
                className="flex-1 py-2.5 text-center text-xs font-bold rounded-xl border border-zinc-700 text-white hover:bg-zinc-900 transition-colors"
              >
                Login
              </NextLink>
              <NextLink
                href="/auth/signup"
                onClick={() => setIsMenuOpen(false)}
                className="flex-1 py-2.5 text-center text-xs font-bold rounded-xl bg-brand text-black hover:bg-brand-light transition-colors"
              >
                Sign Up
              </NextLink>
            </div>
          ) : undefined
        }
      >
        <div className="space-y-4">
          <DeliveryLocation
            className="flex w-full bg-zinc-900/60 border-zinc-800"
            onNavigate={() => setIsMenuOpen(false)}
          />

          <nav className="space-y-1.5" aria-label="Mobile navigation">
            {menuItems.map((item) => (
              <NextLink
                key={item.name}
                href={item.href}
                onClick={() => setIsMenuOpen(false)}
                className={`block px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  pathname === item.href
                    ? "bg-brand text-black"
                    : "text-zinc-300 hover:bg-zinc-900 hover:text-white"
                }`}
              >
                {item.name}
              </NextLink>
            ))}
          </nav>
        </div>
      </SideDrawer>
    </>
  );
}
