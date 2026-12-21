"use client";

import React, { Suspense, useCallback, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import AddressForm from "@/components/customer/AddressForm";
import { createAddress, getMyAddresses } from "@/services/address.service";
import {
  addToCart as addToRemoteCart,
  getCart,
} from "@/services/cart.service";
import { applyCoupon } from "@/services/coupon.service";
import { checkoutOrder } from "@/services/order.service";
import { initiatePayment } from "@/services/payment.service";
import type { AddressInput } from "@/types/address.types";
import type { AppliedCoupon } from "@/types/coupon.types";
import type { CheckoutPaymentMethod } from "@/types/order.types";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useToast } from "@/hooks/useToast";
import { formatCurrency } from "@/lib/utils";
import {
  clearStoredCart,
  getServerCartSnapshot,
  readStoredCart,
  subscribeStore,
} from "@/lib/catalog";

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();
  const initialCoupon = searchParams.get("coupon") ?? "";

  const fetchCheckoutData = useCallback(async () => {
    const [addresses, cart] = await Promise.all([
      getMyAddresses().catch(() => []),
      getCart().catch(() => null),
    ]);
    return { addresses, cart };
  }, []);

  const { data, loading, refetch } = useAsyncData(
    fetchCheckoutData,
    "checkout"
  );

  const localItems = useSyncExternalStore(
    subscribeStore,
    readStoredCart,
    getServerCartSnapshot
  );

  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] =
    useState<CheckoutPaymentMethod>("online");

  // Coupon & Checkout state
  const [couponCode, setCouponCode] = useState(initialCoupon);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(
    null
  );
  const [couponError, setCouponError] = useState<string | null>(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [placingOrder, setPlacingOrder] = useState(false);

  const addresses = data?.addresses ?? [];
  const activeAddressId =
    selectedAddressId ||
    addresses.find((a) => a.isDefault)?._id ||
    addresses[0]?._id ||
    "";

  const remoteItems = data?.cart?.items ?? [];
  const hasRemoteItems = remoteItems.length > 0;
  const itemCount = hasRemoteItems
    ? remoteItems.reduce((sum, item) => sum + item.quantity, 0)
    : localItems.reduce((sum, item) => sum + item.quantity, 0);

  const localSubtotal = localItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const subtotal = hasRemoteItems
    ? (data?.cart?.totalAmount ?? data?.cart?.subtotal ?? 0)
    : localSubtotal;
  const total = appliedCoupon ? appliedCoupon.discountedSubtotal : subtotal;

  const handleSaveAddress = async (payload: AddressInput) => {
    setCheckoutError(null);
    try {
      const created = await createAddress(payload);
      setSelectedAddressId(created._id);
      setShowNewAddress(false);
      toast.success("Address saved");
      refetch();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not save address.";
      setCheckoutError(msg);
      toast.error("Save failed", msg);
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponError(null);
    setApplyingCoupon(true);
    try {
      const result = await applyCoupon({
        code: couponCode.trim().toUpperCase(),
        subtotal,
      });
      setAppliedCoupon(result);
      toast.success("Coupon applied", result.code);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(
        err instanceof Error ? err.message : "Invalid coupon code."
      );
    } finally {
      setApplyingCoupon(false);
    }
  };

  const ensureRemoteCartReady = async () => {
    if (hasRemoteItems) return true;
    if (localItems.length === 0) return false;

    for (const item of localItems) {
      await addToRemoteCart({
        variantId: item.variantId,
        quantity: item.quantity,
      });
    }
    return true;
  };

  const handleCheckout = async () => {
    setCheckoutError(null);
    setCheckoutMessage(null);

    if (!activeAddressId) {
      const msg = "Please add or select a shipping address first.";
      setCheckoutError(msg);
      toast.error("Shipping address required", msg);
      return;
    }

    if (itemCount === 0) {
      const msg = "Your shopping bag is empty. Add products before checking out.";
      setCheckoutError(msg);
      toast.error("Empty bag", msg);
      return;
    }

    setPlacingOrder(true);
    try {
      await ensureRemoteCartReady();

      const order = await checkoutOrder({
        addressId: activeAddressId,
        paymentMethod,
        ...(appliedCoupon?.code
          ? { couponCode: appliedCoupon.code }
          : couponCode.trim()
            ? { couponCode: couponCode.trim().toUpperCase() }
            : {}),
      });

      clearStoredCart();

      if (paymentMethod === "online") {
        setCheckoutMessage("Redirecting you to Stripe Checkout...");
        const session = await initiatePayment({ orderId: order._id });
        if (!session.paymentUrl || !/^https?:\/\//i.test(session.paymentUrl)) {
          throw new Error("Invalid Stripe checkout URL received.");
        }
        window.location.href = session.paymentUrl;
        return;
      }

      toast.success(
        "Order placed",
        `Order #${order.orderNumber} confirmed with Cash on Delivery.`
      );
      router.push(`/orders/${order._id}`);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not complete checkout. Please try again.";
      setCheckoutError(msg);
      toast.error("Checkout failed", msg);
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-zinc-200 pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-950">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Select a shipping address, choose Stripe or Cash on Delivery, and
          place your order.
        </p>
      </div>

      {checkoutMessage && (
        <div className="mt-6 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {checkoutMessage}
        </div>
      )}
      {checkoutError && (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {checkoutError}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Saved Shipping Addresses */}
          <section className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-base font-semibold text-zinc-950">
                <MapPin className="h-4.5 w-4.5 text-indigo-600" />
                Shipping Address
              </div>
              <button
                type="button"
                onClick={() => setShowNewAddress((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500"
              >
                <Plus className="h-3.5 w-3.5" />
                {showNewAddress ? "Close" : "Add New"}
              </button>
            </div>

            {loading ? (
              <div className="h-24 animate-pulse rounded-2xl bg-zinc-100" />
            ) : addresses.length === 0 ? (
              <p className="text-xs text-zinc-500">
                No saved addresses yet. Add a delivery address below or manage
                them in{" "}
                <Link
                  href="/account/addresses"
                  className="font-semibold text-indigo-600 underline"
                >
                  Saved Addresses
                </Link>
                .
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {addresses.map((addr) => {
                  const selected = activeAddressId === addr._id;
                  return (
                    <button
                      key={addr._id}
                      type="button"
                      onClick={() => setSelectedAddressId(addr._id)}
                      className={`rounded-2xl border p-4 text-left transition-all ${
                        selected
                          ? "border-zinc-950 bg-zinc-950/5 ring-2 ring-zinc-950/10"
                          : "border-zinc-200 hover:border-zinc-300"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-zinc-950">
                            {addr.fullName}
                          </span>
                          <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-zinc-600">
                            {addr.label}
                          </span>
                        </div>
                        {addr.isDefault && (
                          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-zinc-600">
                        {addr.streetAddress}
                        {addr.area ? `, ${addr.area}` : ""}
                        {addr.district ? `, ${addr.district}` : ""}
                        {addr.division ? `, ${addr.division}` : ""}
                        {addr.postalCode ? ` ${addr.postalCode}` : ""}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        {addr.phone}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            {showNewAddress && (
              <div className="mt-4">
                <AddressForm
                  defaultIsDefault={addresses.length === 0}
                  submitLabel="Save Address"
                  onCancel={() => setShowNewAddress(false)}
                  onSubmitAddress={handleSaveAddress}
                />
              </div>
            )}
          </section>

          {/* Payment Method */}
          <section className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-base font-semibold text-zinc-950">
              <CreditCard className="h-4.5 w-4.5 text-indigo-600" />
              Payment Method
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("online")}
                className={`flex flex-col gap-2 rounded-2xl border p-4 text-left transition-all ${
                  paymentMethod === "online"
                    ? "border-zinc-950 bg-zinc-950/5 ring-2 ring-zinc-950/10"
                    : "border-zinc-200 hover:border-zinc-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-950">
                    <CreditCard className="h-4 w-4 text-indigo-600" />
                    Pay with Stripe
                  </span>
                  <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-indigo-700">
                    Instant
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-zinc-500">
                  Pay securely via hosted Stripe Checkout with Visa, Mastercard,
                  or supported wallets.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("cod")}
                className={`flex flex-col gap-2 rounded-2xl border p-4 text-left transition-all ${
                  paymentMethod === "cod"
                    ? "border-zinc-950 bg-zinc-950/5 ring-2 ring-zinc-950/10"
                    : "border-zinc-200 hover:border-zinc-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-950">
                    <Banknote className="h-4 w-4 text-emerald-600" />
                    Cash on Delivery
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-emerald-700">
                    <Truck className="h-3 w-3" />
                    COD
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-zinc-500">
                  Pay in cash when your parcel arrives at your doorstep.
                </p>
              </button>
            </div>

            {paymentMethod === "online" && (
              <div className="flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 px-3.5 py-2.5 text-xs text-indigo-900">
                <ShieldCheck className="h-4 w-4 shrink-0 text-indigo-600" />
                You will be redirected to Stripe&apos;s encrypted checkout page
                after creating your order.
              </div>
            )}
          </section>
        </div>

        {/* Order Summary */}
        <aside className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-xs lg:col-span-5 h-fit space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-950">
              Order Summary ({itemCount} {itemCount === 1 ? "item" : "items"})
            </h2>
            <Link
              href="/cart"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-500"
            >
              Edit Bag
            </Link>
          </div>

          {itemCount === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/70 p-4 text-center text-xs text-zinc-500">
              <ShoppingBag className="mx-auto h-5 w-5 text-zinc-400" />
              <p className="mt-2">Your bag is empty.</p>
              <Link
                href="/products"
                className="mt-2 inline-block font-semibold text-indigo-600 underline"
              >
                Browse products
              </Link>
            </div>
          ) : (
            <ul className="max-h-48 divide-y divide-zinc-100 overflow-y-auto pr-1 text-xs">
              {hasRemoteItems
                ? remoteItems.map((item) => {
                    const name = item.product?.name ?? "Product";
                    const unitPrice =
                      item.variant?.unitPrice ??
                      item.variant?.discountPrice ??
                      item.variant?.price ??
                      item.price ??
                      0;
                    const lineTotal = item.subtotal ?? unitPrice * item.quantity;
                    return (
                      <li
                        key={item._id}
                        className="flex items-center justify-between gap-3 py-2.5"
                      >
                        <span className="truncate text-zinc-700">
                          {item.quantity} × {name}
                        </span>
                        <span className="shrink-0 font-semibold text-zinc-950">
                          {formatCurrency(lineTotal)}
                        </span>
                      </li>
                    );
                  })
                : localItems.map((item) => (
                    <li
                      key={`${item.id}-${item.variantId}`}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <span className="truncate text-zinc-700">
                        {item.quantity} × {item.name}
                      </span>
                      <span className="shrink-0 font-semibold text-zinc-950">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
            </ul>
          )}

          <div>
            <label
              htmlFor="checkout-coupon"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
            >
              Promo code
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="checkout-coupon"
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="WELCOME15"
                className="h-10 flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm uppercase text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                disabled={applyingCoupon || subtotal <= 0}
                onClick={handleApplyCoupon}
                className="h-10 rounded-xl border border-zinc-200 px-4 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 disabled:opacity-50"
              >
                {applyingCoupon ? "..." : "Apply"}
              </button>
            </div>
            {appliedCoupon && (
              <p className="mt-1 flex items-center gap-1 text-xs text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {appliedCoupon.code} applied (-
                {formatCurrency(appliedCoupon.discountAmount)})
              </p>
            )}
            {couponError && (
              <p className="mt-1 text-xs text-rose-600">{couponError}</p>
            )}
          </div>

          <dl className="space-y-2.5 border-y border-zinc-100 py-4 text-sm">
            <div className="flex justify-between text-zinc-600">
              <dt>Subtotal</dt>
              <dd>{formatCurrency(subtotal)}</dd>
            </div>
            {appliedCoupon && (
              <div className="flex justify-between text-emerald-700">
                <dt>Discount ({appliedCoupon.code})</dt>
                <dd>-{formatCurrency(appliedCoupon.discountAmount)}</dd>
              </div>
            )}
            <div className="flex justify-between text-zinc-500 text-xs">
              <dt>Shipping</dt>
              <dd>Calculated upon order creation</dd>
            </div>
          </dl>

          <div className="flex justify-between text-base font-bold text-zinc-950">
            <span>Estimated Total</span>
            <span>{formatCurrency(total)}</span>
          </div>

          <button
            type="button"
            disabled={placingOrder || itemCount === 0}
            onClick={handleCheckout}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-zinc-950 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 transition-colors"
          >
            {placingOrder ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : paymentMethod === "online" ? (
              <Lock className="h-4 w-4 text-amber-400" />
            ) : (
              <Banknote className="h-4 w-4 text-emerald-400" />
            )}
            {placingOrder
              ? paymentMethod === "online"
                ? "Connecting to Stripe..."
                : "Placing Order..."
              : paymentMethod === "online"
                ? "Pay with Stripe"
                : "Place Order (Cash on Delivery)"}
          </button>
        </aside>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-64 animate-pulse rounded-3xl border border-zinc-200 bg-white" />
        </main>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
