"use client";

import React from "react";
import NextLink from "next/link";
import { Skeleton } from "@nextui-org/react";
import { FiMapPin } from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";
import useGetAddresses from "@/hooks/useGetAddresses";

type DeliveryLocationProps = {
  className?: string;
  onNavigate?: () => void;
};

export default function DeliveryLocation({
  className = "",
  onNavigate,
}: DeliveryLocationProps) {
  const { user, loading: isAuthLoading } = useAuth();
  const { data: addresses, isLoading: isAddressesLoading } = useGetAddresses();

  const isLoading = isAuthLoading || (Boolean(user) && isAddressesLoading);

  if (isLoading) {
    return (
      <div className={`items-center gap-2 px-2.5 py-1 ${className}`}>
        <Skeleton className="h-8 w-36 rounded-xl bg-zinc-800" />
      </div>
    );
  }

  const userId = user?.customer_id ?? user?.id ?? "";
  const defaultAddress =
    addresses?.find((address) => address.default === true) ?? addresses?.[0];

  const locationSummary = defaultAddress
    ? [defaultAddress.city, defaultAddress.pincode].filter(Boolean).join(", ") ||
      defaultAddress.street ||
      "Saved Address"
    : "";

  const href =
    user && userId
      ? defaultAddress
        ? {
            pathname: `/user/${userId}/addresses/edit`,
            query: { id: defaultAddress.address_id },
          }
        : `/user/${userId}/addresses/create`
      : "/auth/signin";

  const topLabel = user
    ? defaultAddress
      ? `Delivering to ${locationSummary}`
      : "No saved address"
    : "Delivering to you";

  const bottomLabel = user
    ? defaultAddress
      ? "Update Location"
      : "Add Location"
    : "Sign in to set location";

  return (
    <NextLink
      href={href}
      onClick={onNavigate}
      title={user && defaultAddress ? `Edit address: ${locationSummary}` : bottomLabel}
      className={`items-center gap-2 text-left px-2.5 py-1 rounded-xl hover:bg-zinc-900 border border-transparent hover:border-zinc-800 transition-colors cursor-pointer ${className}`}
    >
      <FiMapPin className="text-brand text-base flex-shrink-0" />
      <div className="leading-tight min-w-0">
        <span className="text-[10px] text-zinc-400 block truncate max-w-[165px]">
          {topLabel}
        </span>
        <span className="text-xs font-bold text-white block truncate max-w-[165px]">
          {bottomLabel}
        </span>
      </div>
    </NextLink>
  );
}
