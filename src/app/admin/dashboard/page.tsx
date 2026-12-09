"use client";

import React, { useCallback } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  DollarSign,
  Package,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  Store,
  Users,
} from "lucide-react";
import { getAdminDashboardStats } from "@/services/admin-dashboard.service";
import { useAsyncData } from "@/lib/use-async-data";

export default function AdminDashboardPage() {
  const fetchStats = useCallback(() => getAdminDashboardStats(), []);
  const { data: res, error, loading, refetch } = useAsyncData(
    fetchStats,
    "admin-dashboard"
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
      <div className="mx-auto max-w-6xl flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-16 text-center">
        <AlertCircle className="h-6 w-6 text-rose-600" />
        <h2 className="mt-3 text-base font-semibold text-zinc-950">
          Could not load admin dashboard
        </h2>
        <p className="mt-1 max-w-md text-xs text-zinc-600">
          {error || "Platform metrics are unavailable."}
        </p>
        <button
          type="button"
          onClick={refetch}
          className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      </div>
    );
  }

  const kpis = [
    {
      label: "Total Users",
      value: String(stats.users.total),
      note: `${stats.users.customers} customers · ${stats.users.sellers} sellers`,
      icon: Users,
      accent: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Active Stores",
      value: String(stats.stores.approved),
      note: `${stats.stores.pending} pending · ${stats.stores.total} total`,
      icon: Store,
      accent: "bg-amber-50 text-amber-600",
    },
    {
      label: "Platform Orders",
      value: String(stats.orders.total),
      note: `$${stats.orders.totalOrderVolume.toFixed(2)} order volume`,
      icon: ShoppingCart,
      accent: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Net Revenue",
      value: `$${stats.revenue.netCollected.toFixed(2)}`,
      note: `Gross: $${stats.revenue.grossCollected.toFixed(2)} · Commission: $${stats.commissions.totalCommissionAmount.toFixed(2)}`,
      icon: DollarSign,
      accent: "bg-zinc-100 text-zinc-700",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Platform Administration
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950">
            Platform Overview
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Pending products: {stats.products.pendingReview} · Pending reviews:{" "}
            {stats.reviews.pending} · Refund requests: {stats.refunds.requested}
          </p>
        </div>

        <Link
          href="/admin/products"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors"
        >
          Review Pending Products
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((metric) => {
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

      {/* Recent Orders & Queue Counts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
            <h3 className="text-base font-semibold text-zinc-950">
              Recent Platform Orders
            </h3>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500"
            >
              View orders
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50 py-10 text-center">
              <ShoppingCart className="h-6 w-6 text-zinc-400" />
              <p className="mt-2 text-sm font-medium text-zinc-900">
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
                      #{order.orderNumber}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {order.orderStatus} · {order.paymentStatus} (
                      {order.paymentMethod})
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

        <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs space-y-4">
          <h3 className="text-base font-semibold text-zinc-950 border-b border-zinc-100 pb-4">
            Moderation Queues
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              {
                label: "Pending Products",
                count: stats.products.pendingReview,
                href: "/admin/products",
              },
              {
                label: "Pending Stores",
                count: stats.stores.pending,
                href: "/admin/stores",
              },
              {
                label: "Pending Reviews",
                count: stats.reviews.pending,
                href: "/admin/reviews",
              },
              {
                label: "Refund Requests",
                count: stats.refunds.requested,
                href: "/admin/refunds",
              },
            ].map((q) => (
              <Link
                key={q.label}
                href={q.href}
                className="flex items-center justify-between rounded-xl bg-zinc-50 px-4 py-3 hover:bg-zinc-100 transition-colors"
              >
                <span className="flex items-center gap-2 text-xs font-medium text-zinc-700">
                  <Package className="h-4 w-4 text-indigo-600" />
                  {q.label}
                </span>
                <span className="text-sm font-bold text-zinc-950">
                  {q.count}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
