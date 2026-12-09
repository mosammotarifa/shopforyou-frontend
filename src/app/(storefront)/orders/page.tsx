"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Package,
  RefreshCw,
} from "lucide-react";
import { getMyOrders } from "@/services/order.service";
import type { OrderStatus } from "@/types/order.types";
import { useAsyncData } from "@/lib/use-async-data";

const ORDER_STATUS_FILTERS: { label: string; value: OrderStatus | "" }[] = [
  { label: "All", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Processing", value: "processing" },
  { label: "Shipped", value: "shipped" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
];

const STATUS_BADGE: Record<OrderStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-sky-50 text-sky-700",
  processing: "bg-indigo-50 text-indigo-700",
  shipped: "bg-violet-50 text-violet-700",
  delivered: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-rose-50 text-rose-700",
};

export default function CustomerOrdersPage() {
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "">("");
  const [page, setPage] = useState(1);

  const fetchOrders = useCallback(
    () =>
      getMyOrders({
        page,
        limit: 10,
        status: statusFilter || undefined,
      }),
    [page, statusFilter]
  );

  const { data, error, loading, refetch } = useAsyncData(
    fetchOrders,
    `orders:${statusFilter}:${page}`
  );

  const orders = data?.orders ?? [];
  const totalPages = Math.max(1, data?.totalPages ?? 1);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-950">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Track order status, inspect shipments, and view past purchases.
          </p>
        </div>

        <Link
          href="/account"
          className="text-xs font-semibold text-indigo-600 hover:text-indigo-500"
        >
          Back to Account Overview
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-1.5 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
        {ORDER_STATUS_FILTERS.map((opt) => (
          <button
            key={opt.label}
            type="button"
            onClick={() => {
              setStatusFilter(opt.value);
              setPage(1);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              statusFilter === opt.value
                ? "bg-zinc-950 text-white"
                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-950"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-6 space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl bg-white border border-zinc-200"
            />
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-rose-200 bg-rose-50/70 px-6 py-16 text-center">
          <AlertCircle className="h-6 w-6 text-rose-600" />
          <p className="mt-3 text-sm font-semibold text-zinc-950">{error}</p>
          <button
            type="button"
            onClick={refetch}
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-20 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Package className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-zinc-950">
            No {statusFilter ? `${statusFilter} ` : ""}orders found
          </h2>
          <p className="mt-1 max-w-sm text-xs text-zinc-500">
            Orders you place on ShopForYou will appear here.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
          >
            Start Shopping
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <>
          <ul className="mt-6 space-y-4">
            {orders.map((order) => (
              <li
                key={order._id}
                className="flex flex-col gap-4 rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-bold text-zinc-950">
                      #{order.orderNumber}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${STATUS_BADGE[order.status]}`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">
                    {order.items.length} item(s) · Placed{" "}
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="text-base font-bold text-zinc-950">
                    ${order.total.toFixed(2)}
                  </span>
                  <Link
                    href={`/orders/${order._id}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-zinc-200 px-4 text-xs font-semibold text-zinc-800 hover:bg-zinc-50"
                  >
                    View Details
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>

          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-between border-t border-zinc-200 pt-5">
              <span className="text-xs text-zinc-500">
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium disabled:opacity-45"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium disabled:opacity-45"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </main>
  );
}
