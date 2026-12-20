"use client";

import React, { useCallback, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Ticket,
  Trash2,
} from "lucide-react";
import { getCart } from "@/services/cart.service";
import { applyCoupon } from "@/services/coupon.service";
import type { AppliedCoupon } from "@/types/coupon.types";
import { useSession } from "@/lib/auth-client";
import { useAsyncData } from "@/lib/use-async-data";
import EmptyStateCard from "@/components/shared/EmptyStateCard";
import {
  getServerCartSnapshot,
  readStoredCart,
  removeFromStoredCart,
  subscribeStore,
  updateStoredCartQuantity,
} from "@/lib/catalog";

export default function CartPage() {
  const { data: session } = useSession();
  const isAdmin = (session?.user?.role as string | undefined) === "admin";
  const fetchCart = useCallback(() => getCart().catch(() => null), []);
  const { data: remoteCart, loading } = useAsyncData(fetchCart, "cart");

  const localItems = useSyncExternalStore(
    subscribeStore,
    readStoredCart,
    getServerCartSnapshot
  );

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(
    null
  );
  const [couponError, setCouponError] = useState<string | null>(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const useRemoteCart = Boolean(remoteCart && remoteCart.items.length > 0);
  const localSubtotal = localItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const subtotal = useRemoteCart
    ? (remoteCart?.subtotal ?? 0)
    : localSubtotal;
  const finalTotal = appliedCoupon
    ? appliedCoupon.discountedSubtotal
    : subtotal;

  const handleApplyCoupon = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setCouponError(null);
    setApplyingCoupon(true);
    try {
      const result = await applyCoupon({
        code: couponCode.trim().toUpperCase(),
        subtotal,
      });
      setAppliedCoupon(result);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(
        err instanceof Error ? err.message : "Invalid or expired coupon code."
      );
    } finally {
      setApplyingCoupon(false);
    }
  };

  const hasItems = useRemoteCart || localItems.length > 0;

  if (isAdmin) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <EmptyStateCard
          icon={<ShoppingBag className="h-5 w-5 text-emerald-600" />}
          title="Shopping bag is disabled for administrators"
          description="Administrator accounts manage stores, products, and platform operations and cannot place customer orders."
          actionHref="/admin/dashboard"
          actionLabel="Go to Admin Dashboard"
          rounded="3xl"
        />
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-zinc-200 pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-950">
          Shopping Bag
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Review items in your bag and apply promo codes before checkout.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {loading && localItems.length === 0 ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-2xl border border-zinc-200 bg-white"
                />
              ))}
            </div>
          ) : !hasItems ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-500">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-zinc-950">
                Your shopping bag is empty
              </h2>
              <p className="mt-1 max-w-sm text-xs text-zinc-500">
                Explore products across ShopForYou and add items to begin your
                order.
              </p>
              <Link
                href="/products"
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
              >
                Explore Products
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : useRemoteCart && remoteCart ? (
            <ul className="divide-y divide-zinc-200/80 rounded-3xl border border-zinc-200/80 bg-white px-6 shadow-xs">
              {remoteCart.items.map((item) => (
                <li
                  key={item._id}
                  className="flex items-center justify-between gap-4 py-5"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/products/${item.productId}`}
                      className="text-sm font-semibold text-zinc-950 hover:text-indigo-600"
                    >
                      Product #{item.productId}
                    </Link>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      Variant: {item.variantId} · Qty: {item.quantity}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-zinc-950">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                    <p className="text-xs text-zinc-400">
                      ${item.price.toFixed(2)} each
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="divide-y divide-zinc-200/80 rounded-3xl border border-zinc-200/80 bg-white px-6 shadow-xs">
              {localItems.map((item) => (
                <li
                  key={`${item.id}-${item.variantId}`}
                  className="flex items-center gap-4 py-5"
                >
                  <Link
                    href={`/products/${item.id}`}
                    className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-zinc-100"
                  >
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={64}
                        height={64}
                        unoptimized
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ShoppingBag className="h-5 w-5 text-zinc-400" />
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.id}`}
                      className="text-sm font-semibold text-zinc-950 hover:text-indigo-600 line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      SKU: {item.sku} · ${item.price.toFixed(2)}
                    </p>

                    <div className="mt-2 inline-flex items-center rounded-lg border border-zinc-200">
                      <button
                        type="button"
                        onClick={() =>
                          updateStoredCartQuantity(
                            item.id,
                            item.variantId,
                            item.quantity - 1
                          )
                        }
                        aria-label="Decrease quantity"
                        className="p-1.5 text-zinc-600 hover:bg-zinc-100"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold text-zinc-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateStoredCartQuantity(
                            item.id,
                            item.variantId,
                            item.quantity + 1
                          )
                        }
                        aria-label="Increase quantity"
                        className="p-1.5 text-zinc-600 hover:bg-zinc-100"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className="text-sm font-bold text-zinc-950">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        removeFromStoredCart(item.id, item.variantId)
                      }
                      aria-label={`Remove ${item.name}`}
                      className="text-zinc-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <aside className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-xs lg:col-span-4 h-fit space-y-4">
          <h2 className="text-base font-semibold text-zinc-950">
            Order Summary
          </h2>

          <form onSubmit={handleApplyCoupon} className="space-y-2">
            <label
              htmlFor="cart-coupon"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-600"
            >
              <Ticket className="h-3.5 w-3.5" />
              Coupon Code
            </label>
            <div className="flex gap-2">
              <input
                id="cart-coupon"
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="WELCOME15"
                className="h-9 flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-xs uppercase text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={applyingCoupon || subtotal <= 0}
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-zinc-200 px-3 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 disabled:opacity-50"
              >
                {applyingCoupon && (
                  <Loader2 className="h-3 w-3 animate-spin" />
                )}
                Apply
              </button>
            </div>
            {appliedCoupon && (
              <p className="flex items-center gap-1 text-xs text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {appliedCoupon.code}: -${appliedCoupon.discountAmount.toFixed(2)}
              </p>
            )}
            {couponError && (
              <p className="text-xs text-rose-600">{couponError}</p>
            )}
          </form>

          <dl className="space-y-2.5 border-y border-zinc-100 py-4 text-sm">
            <div className="flex justify-between text-zinc-600">
              <dt>Subtotal</dt>
              <dd>${subtotal.toFixed(2)}</dd>
            </div>
            {appliedCoupon && (
              <div className="flex justify-between text-emerald-700">
                <dt>Discount ({appliedCoupon.code})</dt>
                <dd>-${appliedCoupon.discountAmount.toFixed(2)}</dd>
              </div>
            )}
            <div className="flex justify-between text-zinc-600">
              <dt>Shipping</dt>
              <dd>Calculated at checkout</dd>
            </div>
          </dl>

          <div className="flex justify-between text-base font-bold text-zinc-950">
            <span>Estimated Total</span>
            <span>${finalTotal.toFixed(2)}</span>
          </div>

          <Link
            href="/checkout"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-zinc-950 text-sm font-semibold text-white hover:bg-zinc-800 transition-colors"
          >
            Proceed to Checkout
            <ArrowRight className="h-4 w-4" />
          </Link>
        </aside>
      </div>
    </main>
  );
}
