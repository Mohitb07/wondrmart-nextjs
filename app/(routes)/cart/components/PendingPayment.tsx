"use client";

import type { CartType } from "@/types";
import { axiosInstance } from "@/api";
import { useCartKey } from "@/hooks/useGetCart";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FiClock, FiRefreshCw } from "react-icons/fi";

export default function PendingPayment({ payment }: { payment: NonNullable<CartType["pending_payment"]> }) {
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState("");
  const client = useQueryClient();
  const [, customerId] = useCartKey();
  const id = encodeURIComponent(payment.order_id);
  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) void client.invalidateQueries({ queryKey: ["cartItems", customerId] });
    }, 30000);
    return () => clearInterval(timer);
  }, [client, customerId]);

  async function checkStatus() {
    setChecking(true);
    try {
      const { data } = await axiosInstance.get("/verify_order/" + id);
      if (data.status !== "pending") {
        window.location.assign("/order/" + id);
        return;
      }
      await client.invalidateQueries({ queryKey: ["cartItems", customerId] });
      setMessage("Payment is still pending.");
    } catch {
      setMessage("Could not check payment. Please try again.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <section className="mx-auto flex min-h-[420px] max-w-lg flex-col items-center justify-center gap-4 px-5 text-center">
      <FiClock aria-hidden className="text-amber-400" size={40} />
      <h1 className="text-2xl font-bold">{payment.under_review ? "Payment under review" : "Payment pending"}</h1>
      <p className="text-sm text-default-500">
        {payment.under_review
          ? "Our team is checking this payment with PayU."
          : "We're waiting for PayU to confirm your payment."} Your cart will unlock automatically once the payment succeeds or fails.
      </p>
      <Link href={"/order/" + id} className="break-all text-sm underline">Order {payment.order_id} · ₹{payment.amount}</Link>
      <button type="button" onClick={checkStatus} disabled={checking}
        className="flex items-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-black disabled:opacity-60">
        <FiRefreshCw className={checking ? "animate-spin" : ""} />
        {checking ? "Checking..." : "Check payment status"}
      </button>
      <p role="status" className="text-sm">{message}</p>
      <Link href="/products" className="text-sm underline">Continue browsing</Link>
    </section>
  );
}
