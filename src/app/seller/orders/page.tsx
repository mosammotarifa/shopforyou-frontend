"use client";

import React, { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  ShoppingCart,
  Truck,
} from "lucide-react";
import EmptyStateCard from "@/components/shared/EmptyStateCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useToast } from "@/hooks/useToast";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  getMySellerOrders,
  updateSellerOrderStatus,
} from "@/services/seller-order.service";
import type { OrderStatus } from "@/types/order.types";
import type { SellerOrderStatus } from "@/types/seller-order.types";

const NEXT_STATUS_META: Record<
  SellerOrderStatus,
  { label: string; activeHint: string }
> = {
  confirmed: { label: "Approve Order", activeHint: "Approved & Confirmed" },
  processing: { label: "Start Processing", activeHint: "Processing" },
  shipped: { label: "Mark Shipped", activeHint: "Shipped" },
};

const NEXT_STATUS_OPTIONS: SellerOrderStatus[] = [
  "confirmed",
  "processing",
  "shipped",
];

const STATUS_TABS: { label: string; value: OrderStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Processing", value: "processing" },
  { label: "Shipped", value: "shipped" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
];

export default function SellerOrdersPage() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchOrders = useCallback(
    () => getMySellerOrders({ page, limit: 10 }),
    [page]
  );

  const { data, error, loading, refetch } = useAsyncData(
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
      toast.success("Order status updated", `Marked as ${status}`);
      refetch();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to update order status.";
      setActionError(msg);
      toast.error("Update failed", msg);
    } finally {
      setUpdatingId(null);
    }
  };

  const allOrders = useMemo(() => data?.orders ?? [], [data?.orders]);
  const totalPages = Math.max(1, data?.totalPages ?? 1);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") return allOrders;
    return allOrders.filter((order) => order.status === statusFilter);
  }, [allOrders, statusFilter]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
            Customer Orders &amp; Approvals
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Approve paid or Cash on Delivery customer requests, pack items, and
            manage shipment delivery.
          </p>
        </div>

        <span className="inline-flex items-center self-start rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 sm:self-center">
          Total Orders: {data?.total ?? allOrders.length}
        </span>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-zinc-200/80 bg-white p-2 shadow-xs">
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? "bg-zinc-950 text-white"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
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
              className="h-24 animate-pulse rounded-2xl border border-zinc-200 bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <EmptyStateCard
          icon={<ShoppingCart className="h-5 w-5 text-amber-600" />}
          title="No store orders loaded yet"
          description={
            error ||
            "Customer orders for your storefront will appear here once your store is active and orders arrive."
          }
          onRetry={refetch}
          actionHref="/seller/store"
          actionLabel="View Store Status"
          compact
        />
      ) : filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <ShoppingCart className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-zinc-950">
            {statusFilter === "all"
              ? "No orders found"
              : `No ${statusFilter} orders`}
          </h3>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-zinc-500">
            When customers purchase items from your store, order details and
            fulfillment actions will appear here.
          </p>
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {filteredOrders.map((order) => {
              const items = order.items ?? [];
              const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
              const isUpdating = updatingId === order._id;
              const isTerminal =
                order.status === "cancelled" || order.status === "delivered";
              const nextStep: SellerOrderStatus | null =
                order.status === "pending"
                  ? "confirmed"
                  : order.status === "confirmed"
                    ? "processing"
                    : order.status === "processing"
                      ? "shipped"
                      : null;
              const locationSummary = [
                order.address?.fullName,
                order.address?.area,
                order.address?.district,
              ]
                .filter(Boolean)
                .join(" · ");

              return (
                <li
                  key={order._id}
                  className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs space-y-4"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-zinc-950">
                          #{order.orderNumber}
                        </span>
                        <StatusBadge status={order.status} />
                        {order.status === "pending" && (
                          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-amber-800 ring-1 ring-inset ring-amber-200/80">
                            Needs Approval
                          </span>
                        )}
                        {order.paymentStatus && (
                          <StatusBadge status={order.paymentStatus} />
                        )}
                      </div>
                      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500">
                        <span>
                          {itemCount || items.length} item(s) · Total:{" "}
                          <strong className="font-semibold text-zinc-900">
                            {formatCurrency(order.total)}
                          </strong>
                        </span>
                        {order.paymentMethod && (
                          <span className="inline-flex items-center gap-1">
                            <CreditCard className="h-3.5 w-3.5 text-zinc-400" />
                            {order.paymentMethod === "cod"
                              ? "Cash on Delivery"
                              : "Stripe Paid / Online"}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                          {formatDate(order.createdAt)}
                        </span>
                        {locationSummary && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                            {locationSummary}
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {NEXT_STATUS_OPTIONS.map((status) => {
                        const isRecommended = nextStep === status;
                        return (
                          <button
                            key={status}
                            type="button"
                            disabled={
                              isUpdating || order.status === status || isTerminal
                            }
                            onClick={() => handleStatusChange(order._id, status)}
                            className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors disabled:opacity-45 ${
                              isRecommended
                                ? "bg-zinc-950 text-white hover:bg-zinc-800"
                                : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
                            }`}
                          >
                            {isUpdating ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : status === "confirmed" ? (
                              <CheckCircle2
                                className={`h-3 w-3 ${
                                  isRecommended
                                    ? "text-emerald-400"
                                    : "text-zinc-400"
                                }`}
                              />
                            ) : null}
                            {NEXT_STATUS_META[status].label}
                          </button>
                        );
                      })}
                      {(order.status === "shipped" ||
                        order.status === "processing") && (
                        <Link
                          href={`/seller/shipments?subOrderId=${order._id}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-amber-600 px-3 text-xs font-semibold text-white hover:bg-amber-500 transition-colors"
                        >
                          <Truck className="h-3.5 w-3.5" />
                          Manage Delivery
                        </Link>
                      )}
                    </div>
                  </div>

                  {items.length > 0 && (
                    <div className="rounded-xl border border-zinc-100 bg-zinc-50/70 px-4 py-2.5">
                      <ul className="divide-y divide-zinc-200/60 text-xs">
                        {items.map((item, idx) => (
                          <li
                            key={`${item.productId}-${item.variantId}-${idx}`}
                            className="flex items-center justify-between gap-3 py-2"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Package className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                              <Link
                                href={`/products/${item.productId}`}
                                className="truncate font-semibold text-zinc-900 hover:text-indigo-600"
                              >
                                {item.productName}
                              </Link>
                              {item.sku && (
                                <span className="shrink-0 font-mono text-[11px] text-zinc-400">
                                  ({item.sku})
                                </span>
                              )}
                            </div>
                            <span className="shrink-0 font-medium text-zinc-700">
                              {item.quantity} × {formatCurrency(item.price)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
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
                  onClick={() => setPage((p) => p + 1)}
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
    </div>
  );
}
