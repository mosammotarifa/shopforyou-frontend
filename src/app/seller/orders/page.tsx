"use client";

import React, { useCallback, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  ShoppingCart,
} from "lucide-react";
import {
  getMySellerOrders,
  updateSellerOrderStatus,
} from "@/services/seller-order.service";
import type { SellerOrderStatus } from "@/types/seller-order.types";
import { useAsyncData } from "@/lib/use-async-data";

const NEXT_STATUS_OPTIONS: SellerOrderStatus[] = [
  "confirmed",
  "processing",
  "shipped",
];

export default function SellerOrdersPage() {
  const [page, setPage] = useState(1);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchOrders = useCallback(
    () => getMySellerOrders({ page, limit: 10 }),
    [page]
  );

  const { data: orders, error, loading, refetch } = useAsyncData(
    fetchOrders,
    `seller-orders:${page}`
  );

  const handleStatusChange = async (
    orderId: string,
    status: SellerOrderStatus
  ) => {
    setNotice(null);
    setActionError(null);
    setUpdatingId(orderId);
    try {
      await updateSellerOrderStatus(orderId, { status });
      setNotice(`Order updated to ${status}.`);
      refetch();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to update order status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const list = orders ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
          Orders
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Review customer orders and update fulfillment status.
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {notice}
        </div>
      )}
      {actionError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl bg-white border border-zinc-200"
            />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-12 text-center">
          <AlertCircle className="h-6 w-6 text-rose-600" />
          <p className="mt-2 text-sm font-semibold text-zinc-950">{error}</p>
          <button
            type="button"
            onClick={refetch}
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : list.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <ShoppingCart className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-zinc-950">
            No orders found
          </h3>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-zinc-500">
            When customers purchase items from your store, order details and
            fulfillment actions will appear here.
          </p>
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {list.map((order) => (
              <li
                key={order._id}
                className="flex flex-col gap-4 rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-zinc-950">
                      #{order.orderNumber}
                    </span>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-zinc-700">
                      {order.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">
                    {order.items.length} item(s) · Total: $
                    {order.total.toFixed(2)} ·{" "}
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {NEXT_STATUS_OPTIONS.map((status) => (
                    <button
                      key={status}
                      type="button"
                      disabled={updatingId === order._id || order.status === status}
                      onClick={() => handleStatusChange(order._id, status)}
                      className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold capitalize text-zinc-700 hover:bg-zinc-100 disabled:opacity-45"
                    >
                      Mark {status}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-zinc-500">Page {page}</span>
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
                disabled={list.length < 10}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium disabled:opacity-45"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
