"use client";

import React, { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  MapPin,
  Package,
  Search,
  X,
} from "lucide-react";
import EmptyStateCard from "@/components/shared/EmptyStateCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { useAsyncData } from "@/hooks/useAsyncData";
import { formatCurrency, formatDate } from "@/lib/utils";
import { getMyOrders } from "@/services/order.service";
import type { OrderStatus } from "@/types/order.types";

const PAGE_SIZE = 10;

const ORDER_STATUS_TABS: {
  label: string;
  value: OrderStatus | "all";
  dotClass: string;
}[] = [
  { label: "All", value: "all", dotClass: "bg-zinc-500" },
  { label: "Pending", value: "pending", dotClass: "bg-amber-500" },
  { label: "Confirmed", value: "confirmed", dotClass: "bg-sky-500" },
  { label: "Processing", value: "processing", dotClass: "bg-indigo-500" },
  { label: "Shipped", value: "shipped", dotClass: "bg-violet-500" },
  { label: "Delivered", value: "delivered", dotClass: "bg-emerald-500" },
  { label: "Cancelled", value: "cancelled", dotClass: "bg-rose-500" },
];

export default function CustomerOrdersPage() {
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const fetchAllOrders = useCallback(async () => {
    const firstPage = await getMyOrders({ page: 1, limit: 50 });
    const allOrders = [...firstPage.orders];
    const totalPages = Math.max(1, firstPage.totalPages || 1);

    if (totalPages > 1) {
      const restPages = await Promise.all(
        Array.from({ length: totalPages - 1 }, (_, idx) =>
          getMyOrders({ page: idx + 2, limit: 50 })
        )
      );
      for (const res of restPages) {
        allOrders.push(...res.orders);
      }
    }

    return {
      ...firstPage,
      orders: allOrders,
    };
  }, []);

  const { data, error, loading, refetch } = useAsyncData(
    fetchAllOrders,
    "customer-orders:all"
  );

  const allOrders = useMemo(() => data?.orders ?? [], [data?.orders]);

  const statusCounts = useMemo(() => {
    const counts: Record<OrderStatus | "all", number> = {
      all: allOrders.length,
      pending: 0,
      confirmed: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };

    for (const order of allOrders) {
      const key = order.status;
      if (key in counts) {
        counts[key] += 1;
      }
    }

    return counts;
  }, [allOrders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allOrders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const addrText = [
        order.address?.fullName,
        order.address?.area,
        order.address?.district,
        order.address?.division,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        order.orderNumber.toLowerCase().includes(q) ||
        (order.paymentMethod ?? "").toLowerCase().includes(q) ||
        addrText.includes(q)
      );
    });
  }, [allOrders, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedOrders = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredOrders.slice(start, start + PAGE_SIZE);
  }, [filteredOrders, safePage]);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-indigo-600">
            <Package className="h-3.5 w-3.5" />
            Order Tracking
          </span>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-950">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Filter by order status, monitor payment progress, and inspect full
            order receipts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search order # or area..."
              aria-label="Search orders"
              className="h-10 w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-8 text-sm text-zinc-900 shadow-xs placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <Link
            href="/payments"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-800 shadow-xs hover:bg-zinc-50 transition-colors"
          >
            <CreditCard className="h-3.5 w-3.5 text-indigo-600" />
            Payments
          </Link>
        </div>
      </div>

      {/* Category Status Tabs */}
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-2 shadow-xs">
        <div
          role="tablist"
          aria-label="Filter orders by status"
          className="flex flex-wrap gap-1.5"
        >
          {ORDER_STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            const count = statusCounts[tab.value];
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setStatusFilter(tab.value);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                  active
                    ? "bg-zinc-950 text-white shadow-xs"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    active ? "bg-amber-400" : tab.dotClass
                  }`}
                />
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                    active
                      ? "bg-white/15 text-white"
                      : "bg-zinc-100 text-zinc-600"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-zinc-200 bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <EmptyStateCard
          icon={<Package className="h-5 w-5 text-indigo-600" />}
          title="Could not load orders"
          description={error}
          onRetry={refetch}
          actionHref="/products"
          actionLabel="Start Shopping"
          rounded="3xl"
        />
      ) : filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-20 text-center shadow-xs">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Package className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-zinc-950">
            {statusFilter === "all"
              ? "No orders found"
              : `No ${statusFilter} orders`}
          </h2>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-zinc-500">
            {statusFilter !== "all" || search.trim()
              ? "Try switching to All orders or clearing your search query."
              : "Orders you place on ShopForYou will appear here."}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {(statusFilter !== "all" || search.trim() !== "") && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("all");
                  setSearch("");
                  setPage(1);
                }}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-zinc-200 bg-white px-5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 transition-colors"
              >
                Show All Orders
              </button>
            )}
            <Link
              href="/products"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
            >
              Start Shopping
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <>
          <ul className="space-y-4">
            {paginatedOrders.map((order) => {
              const methodLabel =
                order.paymentMethod === "cod"
                  ? "Cash on Delivery"
                  : order.paymentMethod === "online"
                    ? "Stripe Online"
                    : (order.paymentMethod || "Payment").toUpperCase();
              const locationSummary = [
                order.address?.area,
                order.address?.district,
                order.address?.division,
              ]
                .filter(Boolean)
                .join(", ");

              return (
                <li
                  key={order._id}
                  className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs transition-all hover:border-zinc-300"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-zinc-950">
                          #{order.orderNumber}
                        </span>
                        <StatusBadge status={order.status} />
                        {order.status === "pending" && (
                          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-200/80">
                            Awaiting Seller Approval
                          </span>
                        )}
                        {order.paymentStatus && (
                          <StatusBadge status={order.paymentStatus} />
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                          {formatDate(order.createdAt)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <CreditCard className="h-3.5 w-3.5 text-zinc-400" />
                          {methodLabel}
                        </span>
                        {locationSummary && (
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                            <span className="truncate">{locationSummary}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-zinc-100 pt-3 sm:border-t-0 sm:pt-0 sm:justify-end">
                      <div className="text-left sm:text-right">
                        <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                          Total
                        </p>
                        <p className="text-lg font-bold tracking-tight text-zinc-950">
                          {formatCurrency(order.total)}
                        </p>
                      </div>

                      <Link
                        href={`/orders/${order._id}`}
                        className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
                      >
                        View Details
                        <ArrowRight className="h-3.5 w-3.5 text-amber-400" />
                      </Link>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {totalPages > 1 && (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-zinc-200 pt-5 sm:flex-row">
              <span className="text-xs text-zinc-500">
                Page{" "}
                <span className="font-semibold text-zinc-900">{safePage}</span>{" "}
                of{" "}
                <span className="font-semibold text-zinc-900">
                  {totalPages}
                </span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-45"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-45"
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
