"use client";

import Container from "@/common/Container";
import { Skeleton } from "@nextui-org/react";

export default function Loading() {
  return (
    <div className="min-h-screen bg-zinc-950">
      <Container styles="py-6 sm:py-8 space-y-6">
        {/* Breadcrumb skeleton */}
        <Skeleton className="h-4 w-56 rounded-lg bg-zinc-900" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Image Gallery skeleton */}
          <div className="lg:col-span-6 space-y-4">
            <Skeleton className="aspect-square max-h-[540px] w-full rounded-3xl bg-zinc-900" />
            <div className="flex gap-3">
              <Skeleton className="w-20 h-20 rounded-xl bg-zinc-900" />
            </div>
          </div>

          {/* Right Product Info skeleton */}
          <div className="lg:col-span-6 space-y-5">
            <Skeleton className="h-5 w-28 rounded-full bg-zinc-900" />
            <Skeleton className="h-10 w-4/5 rounded-xl bg-zinc-900" />
            <Skeleton className="h-9 w-36 rounded-xl bg-zinc-900" />

            <div className="flex gap-3 pt-2">
              <Skeleton className="h-12 flex-1 rounded-full bg-zinc-900" />
              <Skeleton className="h-12 flex-1 rounded-full bg-zinc-900" />
            </div>

            <div className="space-y-3 pt-4 border-t border-zinc-900">
              <Skeleton className="h-5 w-32 rounded-lg bg-zinc-900" />
              <Skeleton className="h-4 w-full rounded-lg bg-zinc-900" />
              <Skeleton className="h-4 w-11/12 rounded-lg bg-zinc-900" />
              <Skeleton className="h-4 w-3/4 rounded-lg bg-zinc-900" />
            </div>

            <div className="space-y-3 pt-4 border-t border-zinc-900">
              <Skeleton className="h-5 w-44 rounded-lg bg-zinc-900" />
              <div className="grid grid-cols-2 gap-3">
                <Skeleton className="h-16 rounded-xl bg-zinc-900" />
                <Skeleton className="h-16 rounded-xl bg-zinc-900" />
                <Skeleton className="h-16 rounded-xl bg-zinc-900" />
                <Skeleton className="h-16 rounded-xl bg-zinc-900" />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
