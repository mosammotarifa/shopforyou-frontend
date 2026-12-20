"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Plus,
} from "lucide-react";
import { createAddress, getMyAddresses } from "@/services/address.service";
import { getCart } from "@/services/cart.service";
import { applyCoupon } from "@/services/coupon.service";
import { initiatePayment } from "@/services/payment.service";
import type { AppliedCoupon } from "@/types/coupon.types";
import { useAsyncData } from "@/lib/use-async-data";
import { validateBangladeshPhone } from "@/lib/validation";

export default function CheckoutPage() {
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

  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [showNewAddress, setShowNewAddress] = useState(false);

  // Address form
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("Bangladesh");
  const [savingAddress, setSavingAddress] = useState(false);

  // Coupon & Payment
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(
    null
  );
  const [couponError, setCouponError] = useState<string | null>(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [orderIdInput, setOrderIdInput] = useState("");
  const [paymentMessage, setPaymentMessage] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [initiating, setInitiating] = useState(false);

  const addresses = data?.addresses ?? [];
  const activeAddressId =
    selectedAddressId ||
    addresses.find((a) => a.isDefault)?._id ||
    addresses[0]?._id ||
    "";
  const subtotal = data?.cart?.subtotal ?? 0;
  const total = appliedCoupon ? appliedCoupon.discountedSubtotal : subtotal;

  const handleSaveAddress = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPaymentError(null);

    const phoneCheck = validateBangladeshPhone(phone);
    if (!phoneCheck.valid) {
      setPaymentError(phoneCheck.error || "Invalid Bangladesh phone number.");
      return;
    }

    setSavingAddress(true);
    try {
      const created = await createAddress({
        fullName: fullName.trim(),
        phone: phoneCheck.normalized,
        addressLine: addressLine.trim(),
        city: city.trim(),
        postalCode: postalCode.trim(),
        country: country.trim(),
        isDefault: addresses.length === 0,
      });
      setSelectedAddressId(created._id);
      setShowNewAddress(false);
      setFullName("");
      setPhone("");
      setAddressLine("");
      setCity("");
      setPostalCode("");
      refetch();
    } catch (err) {
      setPaymentError(
        err instanceof Error ? err.message : "Could not save address."
      );
    } finally {
      setSavingAddress(false);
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
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(
        err instanceof Error ? err.message : "Invalid coupon code."
      );
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleInitiatePayment = async () => {
    setPaymentError(null);
    setPaymentMessage(null);
    if (!orderIdInput.trim()) {
      setPaymentError(
        "Create an order from your backend order flow or enter an Order ID to initiate payment."
      );
      return;
    }
    setInitiating(true);
    try {
      const result = await initiatePayment({ orderId: orderIdInput.trim() });
      setPaymentMessage(`Payment initiated (${result.paymentId}).`);
      if (result.paymentUrl) {
        if (!/^https?:\/\//i.test(result.paymentUrl)) {
          throw new Error("Invalid payment redirect URL received.");
        }
        window.location.href = result.paymentUrl;
      }
    } catch (err) {
      setPaymentError(
        err instanceof Error ? err.message : "Could not initiate payment."
      );
    } finally {
      setInitiating(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-zinc-200 pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-950">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Select a saved shipping address, apply coupons, and initiate payment.
        </p>
      </div>

      {paymentMessage && (
        <div className="mt-6 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {paymentMessage}
        </div>
      )}
      {paymentError && (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {paymentError}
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
                Add New
              </button>
            </div>

            {loading ? (
              <div className="h-24 animate-pulse rounded-2xl bg-zinc-100" />
            ) : addresses.length === 0 ? (
              <p className="text-xs text-zinc-500">
                No saved addresses yet. Add one below or manage them in{" "}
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
                        <span className="text-sm font-semibold text-zinc-950">
                          {addr.fullName}
                        </span>
                        {addr.isDefault && (
                          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-zinc-600">
                        {addr.addressLine}, {addr.city} {addr.postalCode}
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
              <form
                onSubmit={handleSaveAddress}
                className="mt-4 space-y-3 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full name"
                    className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm"
                  />
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01712345678"
                    className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    placeholder="Street address"
                    className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm sm:col-span-2"
                  />
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="Postal code"
                    className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="Country"
                    className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm sm:col-span-2"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingAddress}
                  className="inline-flex h-9 items-center gap-2 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white disabled:opacity-60"
                >
                  {savingAddress && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  Save Address
                </button>
              </form>
            )}
          </section>

          {/* Payment Initiation */}
          <section className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-base font-semibold text-zinc-950">
              <CreditCard className="h-4.5 w-4.5 text-indigo-600" />
              Payment Initiation
            </div>
            <div>
              <label
                htmlFor="checkout-order-id"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-600"
              >
                Order ID
              </label>
              <input
                id="checkout-order-id"
                type="text"
                value={orderIdInput}
                onChange={(e) => setOrderIdInput(e.target.value)}
                placeholder="Enter your Order ID"
                className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
              />
            </div>
          </section>
        </div>

        <aside className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-xs lg:col-span-5 h-fit space-y-4">
          <h2 className="text-base font-semibold text-zinc-950">
            Order Summary ({data?.cart?.items.length ?? 0} items)
          </h2>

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
            {couponError && (
              <p className="mt-1 text-xs text-rose-600">{couponError}</p>
            )}
          </div>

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
          </dl>

          <div className="flex justify-between text-base font-bold text-zinc-950">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>

          <button
            type="button"
            disabled={initiating}
            onClick={handleInitiatePayment}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-zinc-950 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 transition-colors"
          >
            {initiating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            {initiating ? "Initiating Payment..." : "Pay Now"}
          </button>
        </aside>
      </div>
    </main>
  );
}
