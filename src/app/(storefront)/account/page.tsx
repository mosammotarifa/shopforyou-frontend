"use client";

import React, { useCallback } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CreditCard,
  Heart,
  MapPin,
  MessageSquare,
  Package,
  RefreshCw,
  RotateCcw,
  ShoppingBag,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { getCustomerDashboardStats } from "@/services/customer-dashboard.service";
import { useAsyncData } from "@/lib/use-async-data";

export default function CustomerDashboardPage() {
  const { data: session, isPending } = useSession();

  const fetchStats = useCallback(() => getCustomerDashboardStats(), []);
  const { data: res, error, loading, refetch } = useAsyncData(
    fetchStats,
    "customer-dashboard"
  );

  if (isPending || loading) {
    return (
      <div className="space-y-6">
        <div className="h-16 w-64 animate-pulse rounded-xl bg-zinc-100" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-2xl bg-zinc-100"
            />
          ))}
        </div>
        <div className="h-48 animate-pulse rounded-2xl bg-zinc-100" />
      </div>
    );
  }

  const displayName =
    session?.user?.name || session?.user?.email?.split("@")[0] || "Customer";
  const stats = res?.data;

  if (error || !stats) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-16 text-center">
        <AlertCircle className="h-6 w-6 text-rose-600" />
        <h1 className="mt-3 text-base font-semibold text-zinc-950">
          Could not load account dashboard
        </h1>
        <p className="mt-1 max-w-md text-xs text-zinc-600">
          {error || "Customer statistics are currently unavailable."}
        </p>
        <button
          type="button"
          onClick={refetch}
          className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Orders",
      value: String(stats.orders.total),
      note: `${stats.orders.pending} pending · ${stats.orders.delivered} delivered`,
      icon: Package,
      accent: "text-indigo-600 bg-indigo-50",
    },
    {
      label: "Net Spent",
      value: `$${stats.payments.netSpent.toFixed(2)}`,
      note: `Saved $${stats.orders.totalDiscountSaved.toFixed(2)} with coupons`,
      icon: CreditCard,
      accent: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Wishlist & Bag",
      value: String(stats.wishlist.itemCount),
      note: `${stats.cart.totalQuantity} item(s) in bag`,
      icon: Heart,
      accent: "text-rose-600 bg-rose-50",
    },
    {
      label: "Saved Addresses",
      value: String(stats.addresses.total),
      note: `${stats.refunds.total} refund(s) · ${stats.reviews.total} review(s)`,
      icon: MapPin,
      accent: "text-amber-600 bg-amber-50",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-zinc-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
            Customer Account
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950">
            Welcome back, {displayName}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Total paid: ${stats.payments.totalPaid.toFixed(2)} · Total
            refunded: ${stats.payments.totalRefunded.toFixed(2)}
          </p>
        </div>

        <Link
          href="/products"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
        >
          <ShoppingBag className="h-4 w-4" />
          Continue Shopping
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Primary Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-500">
                  {stat.label}
                </span>
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-xl ${stat.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-zinc-950">
                {stat.value}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">{stat.note}</p>
            </div>
          );
        })}
      </div>

      {/* Order, Refund & Review Summaries */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4 space-y-2 text-xs">
          <p className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-zinc-500">
            <Package className="h-3.5 w-3.5 text-indigo-600" />
            Order Statuses
          </p>
          <div className="grid grid-cols-2 gap-1.5 text-zinc-700">
            <span>Confirmed: {stats.orders.confirmed}</span>
            <span>Processing: {stats.orders.processing}</span>
            <span>Shipped: {stats.orders.shipped}</span>
            <span>Cancelled: {stats.orders.cancelled}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4 space-y-2 text-xs">
          <p className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-zinc-500">
            <RotateCcw className="h-3.5 w-3.5 text-amber-600" />
            Refunds
          </p>
          <div className="grid grid-cols-2 gap-1.5 text-zinc-700">
            <span>Requested: {stats.refunds.requested}</span>
            <span>Approved: {stats.refunds.approved}</span>
            <span>Completed: {stats.refunds.completed}</span>
            <span>Rejected: {stats.refunds.rejected}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4 space-y-2 text-xs">
          <p className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-zinc-500">
            <MessageSquare className="h-3.5 w-3.5 text-emerald-600" />
            Reviews
          </p>
          <div className="grid grid-cols-2 gap-1.5 text-zinc-700">
            <span>Total: {stats.reviews.total}</span>
            <span>Approved: {stats.reviews.approved}</span>
            <span>Pending: {stats.reviews.pending}</span>
            <span>Rejected: {stats.reviews.rejected}</span>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-6">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
          <h2 className="text-base font-semibold text-zinc-950">
            Recent Orders
          </h2>
          <Link
            href="/orders"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-500"
          >
            View all orders
          </Link>
        </div>

        {stats.recentOrders.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50 px-4 py-10 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-zinc-400 shadow-xs">
              <Package className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm font-medium text-zinc-900">
              No orders placed yet
            </p>
            <p className="mt-1 max-w-sm text-xs text-zinc-500">
              When you place an order on ShopForYou, tracking updates and order
              details will appear here.
            </p>
            <Link
              href="/products"
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
            >
              Browse Products
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {stats.recentOrders.map((order) => (
              <li
                key={order._id}
                className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/orders/${order._id}`}
                      className="text-sm font-bold text-zinc-950 hover:text-indigo-600"
                    >
                      #{order.orderNumber}
                    </Link>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-700">
                      {order.orderStatus}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {order.paymentMethod} · Payment: {order.paymentStatus} ·{" "}
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-zinc-950">
                    ${order.totalAmount.toFixed(2)}
                  </span>
                  <Link
                    href={`/orders/${order._id}`}
                    className="text-xs font-semibold text-indigo-600 hover:underline"
                  >
                    Details
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
