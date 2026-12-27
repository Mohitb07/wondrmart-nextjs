"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminAxios } from "@/api/adminApi";
import { formatPrice } from "@/lib/format";
import { FiRefreshCw } from "react-icons/fi";
import toast from "react-hot-toast";

type Review = {
  order_id: string;
  payu_txnid: string | null;
  order_amount: string;
  createdAt: string;
};

function ReviewRow({ order, superadmin, refresh }: {
  order: Review;
  superadmin: boolean;
  refresh: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState("");
  async function submit(decision: "verify" | "paid" | "failed") {
    if (decision !== "verify" && !window.confirm(
      `Confirm order ${order.order_id} as ${decision} based on PayU reference ${reference.trim()}? This will unlock checkout and cannot be undone.`
    )) return;
    setBusy(true);
    try {
      const { data } = await adminAxios.post("/payment-reviews/" + encodeURIComponent(order.order_id), { decision, reference });
      if (data.status === "pending") toast("PayU has not confirmed the outcome.");
      else toast.success(`Order status: ${data.status}`);
    } catch {
      toast.error("Could not confirm the decision. Check the latest order status.");
    } finally {
      refresh();
      setBusy(false);
    }
  }
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 border-t border-current/15 py-4">
      <div className="min-w-0 break-all">
        <p className="font-semibold">{order.order_id} · {formatPrice(Number(order.order_amount))}</p>
        <p>PayU: {order.payu_txnid || "No transaction ID"} · {new Date(order.createdAt).toLocaleString()}</p>
      </div>
      <button disabled={busy || !order.payu_txnid} onClick={() => submit("verify")}
        className="flex items-center gap-2 underline disabled:opacity-50">
        <FiRefreshCw /> Check PayU
      </button>
      {superadmin && (
        <details className="w-full">
          <summary className="cursor-pointer font-semibold">Record verified outcome</summary>
          <p className="my-2">Confirm the amount and final result with PayU. A missing transaction alone does not confirm failure.</p>
          <div className="flex flex-wrap items-center gap-4">
            <input aria-label="PayU verification reference" placeholder="PayU verification reference"
              className="w-full max-w-xs rounded-md border border-current/30 bg-transparent p-2"
              maxLength={150} value={reference} onChange={event => setReference(event.target.value)} />
            <button disabled={busy || !reference.trim()} className="font-semibold underline disabled:opacity-40"
              onClick={() => submit("paid")}>Confirm paid</button>
            <button disabled={busy || !reference.trim()} className="font-semibold underline disabled:opacity-40"
              onClick={() => submit("failed")}>Confirm failed</button>
          </div>
        </details>
      )}
    </li>
  );
}

export default function PaymentReviews({ superadmin }: { superadmin: boolean }) {
  const [page, setPage] = useState(1);
  const { data, isError, refetch } = useQuery({
    queryKey: ["admin", "payment-reviews", page, superadmin],
    queryFn: async () => (await adminAxios.get<{ orders: Review[]; total: number }>(
      "/payment-reviews", { params: { page } }
    )).data,
    refetchInterval: 60000,
  });
  if (!isError && !data?.total && page === 1) return null;
  return (
    <section className="space-y-3 border-b border-current/20 pb-4 text-sm">
      <h2 className="text-lg font-semibold">Pending payment reviews ({data?.total ?? "..."})</h2>
      {isError && <p role="alert">Could not load payment reviews. <button className="underline" onClick={() => refetch()}>Retry</button></p>}
      <ul>{data?.orders.map(order => (
        <ReviewRow key={order.order_id} order={order} superadmin={superadmin} refresh={refetch} />
      ))}</ul>
      <div className="flex gap-4">
        {page > 1 && <button onClick={() => setPage(page - 1)}>Previous</button>}
        {data && page * 10 < data.total && <button onClick={() => setPage(page + 1)}>Next</button>}
      </div>
    </section>
  );
}
