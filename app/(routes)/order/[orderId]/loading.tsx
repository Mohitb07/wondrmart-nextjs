"use client";

import { Spinner } from "@nextui-org/react";

export default function Loading() {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-4">
      <Spinner size="lg" color="primary" />
      <p className="text-sm text-neutral-400 font-medium">Loading order status...</p>
    </div>
  );
}
