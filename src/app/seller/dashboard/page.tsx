"use client";

import React, { useCallback } from "react";
import Link from "next/link";
import {
  ArrowRight,
  DollarSign,
  Package,
  Plus,
  ShoppingCart,
  Star,
  Store,
  Truck,
} from "lucide-react";
import EmptyStateCard from "@/components/shared/EmptyStateCard";
import { getSellerDashboardStats } from "@/services/seller-dashboard.service";
import { useAsyncData } from "@/lib/use-async-data";

export default function SellerDashboardPage() {
  const fetchStats = useCallback(() => getSellerDashboardStats(), []);
  const { data: res, error, loading, refetch } = useAsyncData(
    fetchStats,
    "seller-dashboard"
  );

  const stats = res?.data;

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="h-28 animate-pulse rounded-2xl bg-white border border-zinc-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-2xl bg-white border border-zinc-200"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="mx-auto max-w-6xl">
        <EmptyStateCard
          icon={<Store className="h-5 w-5 text-amber-600" />}
          title="Seller overview isn&apos;t ready yet"
          description="Create your seller store profile and apply for admin approval to unlock product listings, orders, and earnings metrics."
          onRetry={refetch}
          actionHref="/seller/store"
          actionLabel="Create Store & Apply"
        />
      </div>
    );
  }

  const metricCards = [
    {
      label: "Seller Earnings",
      value: `$${stats.earnings.totalSellerEarning.toFixed(2)}`,
      note: `Paid: $${stats.earnings.paidEarning.toFixed(2)} · Pending: $${stats.earnings.pendingEarning.toFixed(2)}`,
      icon: DollarSign,
      accent: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Active Products",
      value: String(stats.products.active),
      note: `${stats.products.total} total · ${stats.products.pendingReview} pending review`,
      icon: Package,
      accent: "bg-amber-50 text-amber-600",
    },
    {
      label: "Total Orders",
      value: String(stats.orders.total),
      note: `${stats.orders.pending} pending · ${stats.orders.delivered} delivered`,
      icon: ShoppingCart,
      accent: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Store Rating",
      value: stats.reviews.averageRating.toFixed(1),
      note: `${stats.reviews.totalApproved} approved reviews`,
      icon: Star,
      accent: "bg-zinc-100 text-zinc-700",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-800">
            <Store className="h-3.5 w-3.5" />
            {stats.store ? `${stats.store.name} · ${stats.store.status}` : "No Store Created"}
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950">
            Seller Overview
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Sales volume: ${stats.orders.totalSalesAmount.toFixed(2)} ·
            Shipments in transit: {stats.shipments.inTransit}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {!stats.store || stats.store.status !== "approved" ? (
            <Link
              href="/seller/store"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-amber-600 px-4 text-xs font-semibold text-white hover:bg-amber-500 transition-colors"
            >
              <Store className="h-4 w-4" />
              {!stats.store
                ? "Create Store & Apply"
                : `Store Status: ${stats.store.status}`}
            </Link>
          ) : (
            <Link
              href="/seller/products/create"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
            >
              <Plus className="h-4 w-4 text-amber-400" />
              Add Product
            </Link>
          )}
        </div>
      </div>

      {(!stats.store || stats.store.status !== "approved") && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-5 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold">
              {!stats.store
                ? "Step 2: Create your store profile & apply for admin approval"
                : stats.store.status === "pending"
                  ? "Store application pending administrator approval"
                  : `Store status: ${stats.store.status}`}
            </p>
            <p className="mt-0.5 text-amber-800">
              {!stats.store
                ? "Submit your storefront details to apply for admin approval. Product creation unlocks once approved."
                : stats.store.status === "pending"
                  ? "An administrator will review your store soon. Product creation unlocks automatically once approved."
                  : "Please review your store settings on the Store Profile page."}
            </p>
          </div>
          <Link
            href="/seller/store"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 font-semibold text-white hover:bg-zinc-800 transition-colors"
          >
            Open Store Profile
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {stats.store?.status === "approved" && stats.orders.pending > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-5 text-xs text-amber-950 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold">
              {stats.orders.pending} customer order
              {stats.orders.pending === 1 ? "" : "s"} awaiting your approval
            </p>
            <p className="mt-0.5 text-amber-800">
              Review paid and Cash on Delivery customer requests, approve them,
              and begin fulfillment.
            </p>
          </div>
          <Link
            href="/seller/orders"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 font-semibold text-white hover:bg-zinc-800 transition-colors"
          >
            Review &amp; Approve Orders
            <ArrowRight className="h-3.5 w-3.5 text-amber-400" />
          </Link>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((metric) => {
          const Icon = metric.icon;
          return (
            <div
              key={metric.label}
              className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-500">
                  {metric.label}
                </span>
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${metric.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-zinc-950">
                {metric.value}
              </p>
              <p className="mt-1 text-xs text-zinc-400">{metric.note}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Orders & Shipments Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
            <h3 className="text-base font-semibold text-zinc-950">
              Recent Store Orders
            </h3>
            <Link
              href="/seller/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-600"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50 px-4 py-10 text-center">
              <ShoppingCart className="h-6 w-6 text-zinc-400" />
              <p className="mt-2.5 text-sm font-medium text-zinc-900">
                No recent orders
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {stats.recentOrders.map((order) => (
                <li
                  key={order._id}
                  className="flex items-center justify-between py-3.5 text-sm"
                >
                  <div>
                    <p className="font-semibold text-zinc-950">
                      #{order.orderId}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {order.status} ·{" "}
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="font-bold text-zinc-950">
                    ${order.totalAmount.toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
            <h3 className="text-base font-semibold text-zinc-950">
              Fulfillment &amp; Shipments
            </h3>
            <Link
              href="/seller/shipments"
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-600"
            >
              Manage shipments
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            {[
              { label: "Pending", value: stats.shipments.pending },
              { label: "Processing", value: stats.shipments.processing },
              { label: "Shipped", value: stats.shipments.shipped },
              { label: "In Transit", value: stats.shipments.inTransit },
              { label: "Out for Delivery", value: stats.shipments.outForDelivery },
              { label: "Delivered", value: stats.shipments.delivered },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-xl bg-zinc-50 px-3.5 py-2.5"
              >
                <span className="flex items-center gap-1.5 text-zinc-600">
                  <Truck className="h-3.5 w-3.5 text-zinc-400" />
                  {item.label}
                </span>
                <span className="font-bold text-zinc-950">{item.value}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
