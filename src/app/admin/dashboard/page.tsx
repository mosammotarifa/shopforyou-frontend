"use client";

import React, { useCallback } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgePercent,
  CheckCircle2,
  Clock,
  DollarSign,
  MessageSquare,
  Package,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Store,
  TrendingUp,
  Users,
} from "lucide-react";
import { getAdminDashboardStats } from "@/services/admin-dashboard.service";
import { useAsyncData } from "@/lib/use-async-data";
import EmptyStateCard from "@/components/shared/EmptyStateCard";

const formatMoney = (value?: number) =>
  `$${(value ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatCount = (value?: number) => (value ?? 0).toLocaleString("en-US");

const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getStatusBadgeClass = (status: string) => {
  const normalized = status.toLowerCase();
  if (
    normalized === "delivered" ||
    normalized === "paid" ||
    normalized === "completed" ||
    normalized === "approved" ||
    normalized === "active"
  ) {
    return "bg-emerald-50 text-emerald-700 ring-emerald-200/80";
  }
  if (
    normalized === "pending" ||
    normalized === "requested" ||
    normalized === "processing" ||
    normalized === "confirmed"
  ) {
    return "bg-amber-50 text-amber-700 ring-amber-200/80";
  }
  if (normalized === "shipped") {
    return "bg-indigo-50 text-indigo-700 ring-indigo-200/80";
  }
  if (
    normalized === "cancelled" ||
    normalized === "rejected" ||
    normalized === "failed" ||
    normalized === "suspended"
  ) {
    return "bg-rose-50 text-rose-700 ring-rose-200/80";
  }
  return "bg-zinc-100 text-zinc-700 ring-zinc-200/80";
};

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
        <div className="h-32 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-2xl border border-zinc-200 bg-white"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-20 animate-pulse rounded-2xl border border-zinc-200 bg-white"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-72 animate-pulse rounded-2xl border border-zinc-200 bg-white"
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
          icon={<ShieldCheck className="h-5 w-5 text-indigo-600" />}
          title="Platform overview metrics aren&apos;t available yet"
          description="Live marketplace statistics for users, stores, orders, revenue, and moderation queues will appear here once your backend data is connected."
          onRetry={refetch}
          actionHref="/admin/stores"
          actionLabel="Manage Stores"
        />
      </div>
    );
  }

  const totalPendingActions =
    stats.products.pendingReview +
    stats.stores.pending +
    stats.reviews.pending +
    stats.refunds.requested;

  const kpis = [
    {
      label: "Net Revenue",
      value: formatMoney(stats.revenue.netCollected),
      note: `Gross ${formatMoney(stats.revenue.grossCollected)} · Refunded ${formatMoney(stats.revenue.totalRefunded)}`,
      icon: DollarSign,
      accent: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Platform Orders",
      value: formatCount(stats.orders.total),
      note: `${formatMoney(stats.orders.totalOrderVolume)} total volume · ${formatCount(stats.orders.delivered)} delivered`,
      icon: ShoppingCart,
      accent: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Active Catalog",
      value: formatCount(stats.products.active),
      note: `${formatCount(stats.stores.approved)} active stores · ${formatCount(stats.products.total)} total products`,
      icon: Package,
      accent: "bg-amber-50 text-amber-600",
    },
    {
      label: "Registered Users",
      value: formatCount(stats.users.total),
      note: `${formatCount(stats.users.customers)} customers · ${formatCount(stats.users.sellers)} sellers`,
      icon: Users,
      accent: "bg-zinc-100 text-zinc-700",
    },
  ];

  const moderationQueues = [
    {
      label: "Pending Products",
      count: stats.products.pendingReview,
      href: "/admin/products",
      icon: Package,
      hint: "Awaiting catalog approval",
    },
    {
      label: "Pending Stores",
      count: stats.stores.pending,
      href: "/admin/stores",
      icon: Store,
      hint: "Seller store applications",
    },
    {
      label: "Pending Reviews",
      count: stats.reviews.pending,
      href: "/admin/reviews",
      icon: MessageSquare,
      hint: "Customer feedback queue",
    },
    {
      label: "Refund Requests",
      count: stats.refunds.requested,
      href: "/admin/refunds",
      icon: RotateCcw,
      hint: "Open refund tickets",
    },
  ];

  const orderPipeline = [
    { label: "Pending", count: stats.orders.pending, color: "bg-amber-500" },
    { label: "Confirmed", count: stats.orders.confirmed, color: "bg-sky-500" },
    { label: "Processing", count: stats.orders.processing, color: "bg-indigo-500" },
    { label: "Shipped", count: stats.orders.shipped, color: "bg-violet-500" },
    { label: "Delivered", count: stats.orders.delivered, color: "bg-emerald-500" },
    { label: "Cancelled", count: stats.orders.cancelled, color: "bg-rose-500" },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col gap-5 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Platform Administration
            </span>
            {totalPendingActions > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                <Clock className="h-3 w-3" />
                {formatCount(totalPendingActions)} items need attention
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                <CheckCircle2 className="h-3 w-3" />
                All moderation queues clear
              </span>
            )}
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
            Platform Overview
          </h2>
          <p className="text-sm text-zinc-500">
            Real-time marketplace metrics across stores, products, orders,
            commissions, and refunds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={refetch}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>

          <Link
            href="/admin/stores"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 transition-colors"
          >
            <Store className="h-3.5 w-3.5 text-amber-600" />
            Stores
            {stats.stores.pending > 0 && (
              <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                {stats.stores.pending}
              </span>
            )}
          </Link>

          <Link
            href="/admin/products"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors"
          >
            Review Products
            {stats.products.pendingReview > 0 && (
              <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {stats.products.pendingReview}
              </span>
            )}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Primary KPI Grid */}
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
              <p className="mt-3 text-2xl font-bold tracking-tight text-zinc-950">
                {metric.value}
              </p>
              <p className="mt-1 text-xs text-zinc-500">{metric.note}</p>
            </div>
          );
        })}
      </div>

      {/* Actionable Moderation Queues */}
      <section aria-label="Moderation queues" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {moderationQueues.map((q) => {
          const Icon = q.icon;
          const hasPending = q.count > 0;
          return (
            <Link
              key={q.label}
              href={q.href}
              className="group flex items-center justify-between rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs transition-all hover:border-indigo-300 hover:shadow-sm"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    hasPending
                      ? "bg-amber-50 text-amber-600"
                      : "bg-zinc-100 text-zinc-500"
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-zinc-950 group-hover:text-indigo-600 transition-colors">
                    {q.label}
                  </p>
                  <p className="truncate text-xs text-zinc-500">{q.hint}</p>
                </div>
              </div>

              <span
                className={`ml-3 shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                  hasPending
                    ? "bg-amber-100 text-amber-800"
                    : "bg-zinc-100 text-zinc-600"
                }`}
              >
                {formatCount(q.count)}
              </span>
            </Link>
          );
        })}
      </section>

      {/* Financials, Commissions & Order Pipeline */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Revenue & Refunds */}
        <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-600" />
                <h3 className="text-base font-semibold text-zinc-950">
                  Revenue & Refunds
                </h3>
              </div>
              <Link
                href="/admin/refunds"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500"
              >
                Refunds
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-zinc-500">Gross Collected</dt>
                <dd className="font-semibold text-zinc-950">
                  {formatMoney(stats.revenue.grossCollected)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-zinc-500">Total Refunded</dt>
                <dd className="font-semibold text-rose-600">
                  -{formatMoney(stats.revenue.totalRefunded)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-zinc-500">Pending Refunds</dt>
                <dd className="font-semibold text-amber-600">
                  {formatMoney(stats.revenue.pendingRefundsAmount)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-zinc-100 pt-3">
                <dt className="font-semibold text-zinc-900">Net Collected</dt>
                <dd className="text-base font-bold text-emerald-600">
                  {formatMoney(stats.revenue.netCollected)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-xl bg-zinc-50 p-3 text-center">
            <div>
              <p className="text-[11px] text-zinc-500">Requested</p>
              <p className="text-sm font-bold text-zinc-950">
                {formatCount(stats.refunds.requested)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-zinc-500">Processing</p>
              <p className="text-sm font-bold text-zinc-950">
                {formatCount(stats.refunds.approved + stats.refunds.processing)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-zinc-500">Completed</p>
              <p className="text-sm font-bold text-zinc-950">
                {formatCount(stats.refunds.completed)}
              </p>
            </div>
          </div>
        </section>

        {/* Commissions & Payouts */}
        <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
              <div className="flex items-center gap-2">
                <BadgePercent className="h-4 w-4 text-indigo-600" />
                <h3 className="text-base font-semibold text-zinc-950">
                  Commissions & Payouts
                </h3>
              </div>
              <Link
                href="/admin/commissions"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500"
              >
                Manage
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-zinc-500">Platform Commission</dt>
                <dd className="font-semibold text-indigo-600">
                  {formatMoney(stats.commissions.totalCommissionAmount)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-zinc-500">Total Seller Earnings</dt>
                <dd className="font-semibold text-zinc-950">
                  {formatMoney(stats.commissions.totalSellerEarning)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-zinc-500">Commission Records</dt>
                <dd className="font-semibold text-zinc-950">
                  {formatCount(stats.commissions.totalRecords)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-xl bg-zinc-50 p-3 text-center">
            <div>
              <p className="text-[11px] text-zinc-500">Pending</p>
              <p className="text-xs font-bold text-amber-700">
                {formatMoney(stats.commissions.pendingAmount)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-zinc-500">Approved</p>
              <p className="text-xs font-bold text-indigo-700">
                {formatMoney(stats.commissions.approvedAmount)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-zinc-500">Paid</p>
              <p className="text-xs font-bold text-emerald-700">
                {formatMoney(stats.commissions.paidAmount)}
              </p>
            </div>
          </div>
        </section>

        {/* Order Pipeline */}
        <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-indigo-600" />
              <h3 className="text-base font-semibold text-zinc-950">
                Order Pipeline
              </h3>
            </div>
            <Link
              href="/admin/shipments"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500"
            >
              Shipments
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {orderPipeline.map((stage) => {
              const pct =
                stats.orders.total > 0
                  ? Math.round((stage.count / stats.orders.total) * 100)
                  : 0;
              return (
                <div key={stage.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-zinc-700">
                      {stage.label}
                    </span>
                    <span className="font-semibold text-zinc-950">
                      {formatCount(stage.count)}{" "}
                      <span className="font-normal text-zinc-400">
                        ({pct}%)
                      </span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className={`h-full rounded-full ${stage.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Ecosystem Breakdown & Recent Platform Orders */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Marketplace Health Breakdown */}
        <section className="lg:col-span-5 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs space-y-5">
          <div className="border-b border-zinc-100 pb-4">
            <h3 className="text-base font-semibold text-zinc-950">
              Marketplace Health
            </h3>
            <p className="mt-0.5 text-xs text-zinc-500">
              Status distribution across users, stores, products, and reviews.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Link
              href="/admin/users"
              className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-3.5 hover:border-zinc-200 transition-colors"
            >
              <p className="text-xs font-semibold text-zinc-900">Users</p>
              <p className="mt-1 text-lg font-bold text-zinc-950">
                {formatCount(stats.users.total)}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                {stats.users.customers} customers · {stats.users.sellers}{" "}
                sellers · {stats.users.admins} admins
              </p>
            </Link>

            <Link
              href="/admin/stores"
              className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-3.5 hover:border-zinc-200 transition-colors"
            >
              <p className="text-xs font-semibold text-zinc-900">Stores</p>
              <p className="mt-1 text-lg font-bold text-zinc-950">
                {formatCount(stats.stores.total)}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                {stats.stores.approved} approved · {stats.stores.rejected}{" "}
                rejected · {stats.stores.suspended} suspended
              </p>
            </Link>

            <Link
              href="/admin/products"
              className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-3.5 hover:border-zinc-200 transition-colors"
            >
              <p className="text-xs font-semibold text-zinc-900">Products</p>
              <p className="mt-1 text-lg font-bold text-zinc-950">
                {formatCount(stats.products.total)}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                {stats.products.active} active · {stats.products.draft} draft ·{" "}
                {stats.products.rejected} rejected
              </p>
            </Link>

            <Link
              href="/admin/reviews"
              className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-3.5 hover:border-zinc-200 transition-colors"
            >
              <p className="text-xs font-semibold text-zinc-900">Reviews</p>
              <p className="mt-1 text-lg font-bold text-zinc-950">
                {formatCount(stats.reviews.total)}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                {stats.reviews.approved} approved · {stats.reviews.pending}{" "}
                pending · {stats.reviews.rejected} rejected
              </p>
            </Link>
          </div>
        </section>

        {/* Recent Platform Orders */}
        <section className="lg:col-span-7 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
            <div>
              <h3 className="text-base font-semibold text-zinc-950">
                Recent Platform Orders
              </h3>
              <p className="mt-0.5 text-xs text-zinc-500">
                Latest customer transactions across seller stores.
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500"
            >
              All orders
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50 py-12 text-center">
              <ShoppingCart className="h-6 w-6 text-zinc-400" />
              <p className="mt-2 text-sm font-medium text-zinc-900">
                No recent orders
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                New platform orders will appear here as customers check out.
              </p>
            </div>
          ) : (
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-100 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    <th className="py-3 pr-3">Order</th>
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3">Order Status</th>
                    <th className="py-3 px-3">Payment</th>
                    <th className="py-3 pl-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {stats.recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-zinc-50/60">
                      <td className="py-3 pr-3 font-semibold text-zinc-950">
                        #{order.orderNumber}
                      </td>
                      <td className="py-3 px-3 text-xs text-zinc-500 whitespace-nowrap">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ring-1 ring-inset ${getStatusBadgeClass(order.orderStatus)}`}
                        >
                          {order.orderStatus}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ring-1 ring-inset ${getStatusBadgeClass(order.paymentStatus)}`}
                          >
                            {order.paymentStatus}
                          </span>
                          <span className="text-[11px] uppercase text-zinc-400">
                            {order.paymentMethod}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 pl-3 text-right font-bold text-zinc-950 whitespace-nowrap">
                        {formatMoney(order.totalAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
