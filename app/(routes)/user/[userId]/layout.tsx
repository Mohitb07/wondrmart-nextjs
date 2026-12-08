"use client";

import Container from "@/common/Container";
import { useAuth } from "@/context/AuthContext";
import { BreadcrumbItem, Breadcrumbs } from "@nextui-org/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function UserLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { userId: string };
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading: isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/auth/signin");
    }
  }, [isLoading, user, router]);

  const segments = pathname.split("/").filter(Boolean);
  const lastSegment = segments[segments.length - 1] || "";
  const isAccountIndexPage = lastSegment === params.userId;
  const isAddressMode =
    pathname.includes("addresses") &&
    (lastSegment === "create" || lastSegment === "edit");
  const isOrderDetailPage =
    pathname.includes("orders") &&
    lastSegment !== "orders" &&
    lastSegment.length > 0;

  const formattedTitle = lastSegment
    ? lastSegment[0].toUpperCase() + lastSegment.substring(1)
    : "";

  let pageTitle = "";
  if (isAddressMode) {
    pageTitle = `${formattedTitle} Address`;
  } else if (isOrderDetailPage) {
    pageTitle = "Order Detail";
  } else if (!isAccountIndexPage) {
    pageTitle = `Your ${formattedTitle}`;
  }

  // Build breadcrumbs starting from Account (/user/[userId])
  const userIdx = segments.indexOf(params.userId);
  const subSegments = userIdx >= 0 ? segments.slice(userIdx + 1) : [];
  const breadCrumbList = [
    { href: `/user/${params.userId}`, text: "Account" },
    ...subSegments.map((seg, idx) => ({
      href: `/user/${params.userId}/${subSegments.slice(0, idx + 1).join("/")}`,
      text:
        isOrderDetailPage && idx === subSegments.length - 1
          ? seg
          : seg[0].toUpperCase() + seg.substring(1),
    })),
  ];

  return (
    <Container styles="py-6 sm:py-8">
      <main className="space-y-6">
        {!isAccountIndexPage && (
          <div className="space-y-2.5">
            {breadCrumbList.length > 1 && (
              <Breadcrumbs size="sm">
                {breadCrumbList.map((breadcrumb, index) => (
                  <BreadcrumbItem key={breadcrumb.href}>
                    {index === breadCrumbList.length - 1 ? (
                      <span className="text-brand font-medium">
                        {breadcrumb.text}
                      </span>
                    ) : (
                      <Link
                        href={breadcrumb.href}
                        className="text-zinc-400 hover:text-white transition-colors"
                      >
                        {breadcrumb.text}
                      </Link>
                    )}
                  </BreadcrumbItem>
                ))}
              </Breadcrumbs>
            )}
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {pageTitle}
            </h1>
          </div>
        )}
        {children}
      </main>
    </Container>
  );
}
