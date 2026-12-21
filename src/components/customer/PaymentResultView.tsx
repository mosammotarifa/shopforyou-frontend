"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Loader2,
  Package,
  Receipt,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useToast } from "@/hooks/useToast";
import { clearStoredCart } from "@/lib/catalog";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  getMyPayments,
  getPaymentStatus,
  initiatePayment,
  verifyStripeSession,
} from "@/services/payment.service";
import type { Payment } from "@/types/payment.types";

export type PaymentResultOutcome = "success" | "failed" | "cancelled";

interface PaymentResultViewProps {
  outcome: PaymentResultOutcome;
}

function PaymentResultContent({ outcome }: PaymentResultViewProps) {
  const searchParams = useSearchParams();
  const toast = useToast();

  const sessionId =
    searchParams.get("session_id") ?? searchParams.get("sessionId") ?? "";
  const paymentIdParam = searchParams.get("paymentId") ?? "";
  const orderIdParam = searchParams.get("orderId") ?? "";
  const errorMessageParam =
    searchParams.get("message") ?? searchParams.get("error") ?? "";

  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (outcome === "success") {
      clearStoredCart();
    }
  }, [outcome]);

  const resolvePaymentDetails = useCallback(async () => {
    let payment: Payment | null = null;
    let verificationError: string | null = null;

    if (outcome === "success") {
      if (sessionId) {
        try {
          payment = await verifyStripeSession(sessionId);
        } catch (err) {
          verificationError =
            err instanceof Error
              ? err.message
              : "Could not verify Stripe session.";
        }
      } else if (paymentIdParam) {
        try {
          payment = await getPaymentStatus(paymentIdParam);
        } catch (err) {
          verificationError =
            err instanceof Error
              ? err.message
              : "Could not retrieve payment receipt.";
        }
      }

      if (!payment) {
        const list = await getMyPayments().catch(() => []);
        if (orderIdParam) {
          payment = list.find((item) => item.orderId === orderIdParam) ?? null;
        }
        if (!payment && list.length > 0) {
          payment = list[0];
        }
      }
    } else if (paymentIdParam) {
      payment = await getPaymentStatus(paymentIdParam).catch(() => null);
    }

    return { payment, verificationError };
  }, [outcome, sessionId, paymentIdParam, orderIdParam]);

  const { data, loading, refetch } = useAsyncData(
    resolvePaymentDetails,
    `payment-result:${outcome}:${sessionId}:${paymentIdParam}:${orderIdParam}`
  );

  const payment = data?.payment ?? null;
  const verificationError = data?.verificationError ?? null;
  const resolvedOrderId = payment?.orderId || orderIdParam;
  const isSuccess = outcome === "success";
  const isCancelled = outcome === "cancelled";

  const handleRetryPayment = async () => {
    if (!resolvedOrderId) return;
    setRetrying(true);
    try {
      const result = await initiatePayment({ orderId: resolvedOrderId });
      if (!result.paymentUrl || !/^https?:\/\//i.test(result.paymentUrl)) {
        throw new Error("Invalid Stripe checkout URL received.");
      }
      window.location.href = result.paymentUrl;
    } catch (err) {
      toast.error(
        "Retry failed",
        err instanceof Error
          ? err.message
          : "Could not restart Stripe checkout."
      );
      setRetrying(false);
    }
  };

  if (loading && isSuccess) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-4 py-16 sm:px-6">
        <div className="w-full rounded-3xl border border-zinc-200/80 bg-white p-10 text-center shadow-xs space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Loader2 className="h-7 w-7 animate-spin" />
          </div>
          <h1 className="text-xl font-bold text-zinc-950">
            Verifying Your Stripe Payment
          </h1>
          <p className="mx-auto max-w-md text-sm text-zinc-500">
            Confirming your transaction receipt and updating your order status.
            This only takes a moment.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-xs">
        {/* Status Header */}
        <div
          className={`border-b px-6 py-8 text-center sm:px-10 ${
            isSuccess
              ? "border-emerald-100 bg-gradient-to-b from-emerald-50/70 to-white"
              : isCancelled
                ? "border-amber-100 bg-gradient-to-b from-amber-50/70 to-white"
                : "border-rose-100 bg-gradient-to-b from-rose-50/70 to-white"
          }`}
        >
          <div
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ring-8 ${
              isSuccess
                ? "bg-emerald-600 text-white ring-emerald-50"
                : isCancelled
                  ? "bg-amber-500 text-white ring-amber-50"
                  : "bg-rose-600 text-white ring-rose-50"
            }`}
          >
            {isSuccess ? (
              <CheckCircle2 className="h-8 w-8" />
            ) : isCancelled ? (
              <AlertTriangle className="h-8 w-8" />
            ) : (
              <XCircle className="h-8 w-8" />
            )}
          </div>

          <div className="mt-5 flex flex-col items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                isSuccess
                  ? "bg-emerald-100 text-emerald-800"
                  : isCancelled
                    ? "bg-amber-100 text-amber-800"
                    : "bg-rose-100 text-rose-800"
              }`}
            >
              <CreditCard className="h-3.5 w-3.5" />
              {isSuccess
                ? "Stripe Payment Verified"
                : isCancelled
                  ? "Checkout Cancelled"
                  : "Payment Incomplete"}
            </span>

            <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
              {isSuccess
                ? "Thank you! Your payment succeeded"
                : isCancelled
                  ? "Payment was cancelled"
                  : "Payment could not be completed"}
            </h1>

            <p className="max-w-lg text-sm leading-relaxed text-zinc-600">
              {isSuccess
                ? "Your payment has been received and your order is moving forward. Below is your transaction summary."
                : errorMessageParam
                  ? errorMessageParam
                  : isCancelled
                    ? "No charges were made to your card. Your pending order can still be completed whenever you are ready."
                    : "Your card was not charged, or the authorization failed. You can retry with Stripe Checkout or choose another payment method."}
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-6 p-6 sm:p-10">
          {verificationError && (
            <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold">Receipt verification notice</p>
                <p className="mt-0.5 text-amber-800">{verificationError}</p>
              </div>
              <button
                type="button"
                onClick={refetch}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-amber-900 px-3 text-xs font-semibold text-white hover:bg-amber-800"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry Check
              </button>
            </div>
          )}

          {payment ? (
            <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200/70 pb-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-700">
                  <Receipt className="h-4 w-4 text-indigo-600" />
                  Transaction Summary
                </div>
                <StatusBadge status={payment.status} />
              </div>

              <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-zinc-500">Transaction Reference</dt>
                  <dd className="mt-0.5 truncate font-mono text-xs font-semibold text-zinc-950">
                    {payment.transactionId ||
                      payment.stripeSessionId ||
                      payment.paymentId ||
                      payment._id ||
                      "—"}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-zinc-500">Amount</dt>
                  <dd className="mt-0.5 text-base font-bold text-zinc-950">
                    {formatCurrency(payment.amount)}{" "}
                    {payment.currency && payment.currency !== "USD" ? (
                      <span className="text-xs font-medium text-zinc-500">
                        ({payment.currency})
                      </span>
                    ) : null}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-zinc-500">Gateway &amp; Method</dt>
                  <dd className="mt-0.5 text-xs font-semibold uppercase text-zinc-800">
                    {(payment.gateway || "stripe")} ·{" "}
                    {payment.paymentMethod || "online"}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-zinc-500">Date</dt>
                  <dd className="mt-0.5 text-xs font-medium text-zinc-800">
                    {formatDate(payment.paidAt || payment.createdAt)}
                  </dd>
                </div>

                {resolvedOrderId && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-zinc-500">Order Reference</dt>
                    <dd className="mt-0.5 font-mono text-xs font-medium text-zinc-800">
                      #{resolvedOrderId}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-4 text-xs text-zinc-600">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
              <div>
                <p className="font-semibold text-zinc-900">
                  {isSuccess
                    ? "Your Stripe checkout session completed"
                    : "Need to complete your order?"}
                </p>
                <p className="mt-0.5 leading-relaxed">
                  {isSuccess
                    ? "You can review all payment receipts in Payment History and follow shipment updates inside My Orders."
                    : "Open My Orders to retry payment on any pending order, or return to Checkout to place a new order."}
                </p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
            {isSuccess ? (
              <>
                <Link
                  href={
                    resolvedOrderId ? `/orders/${resolvedOrderId}` : "/orders"
                  }
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-zinc-950 px-6 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
                >
                  <Package className="h-4 w-4 text-amber-400" />
                  {resolvedOrderId ? "View Order Details" : "View My Orders"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/payments"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 transition-colors"
                >
                  Payment History
                </Link>
                <Link
                  href="/products"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 transition-colors"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Continue Shopping
                </Link>
              </>
            ) : (
              <>
                {resolvedOrderId ? (
                  <button
                    type="button"
                    disabled={retrying}
                    onClick={handleRetryPayment}
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-zinc-950 px-6 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 transition-colors"
                  >
                    {retrying ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CreditCard className="h-4 w-4 text-amber-400" />
                    )}
                    {retrying ? "Opening Stripe..." : "Try Stripe Payment Again"}
                  </button>
                ) : (
                  <Link
                    href="/checkout"
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-zinc-950 px-6 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
                  >
                    <CreditCard className="h-4 w-4 text-amber-400" />
                    Return to Checkout
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
                <Link
                  href="/orders"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 transition-colors"
                >
                  <Package className="h-3.5 w-3.5" />
                  My Orders
                </Link>
                <Link
                  href="/products"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 transition-colors"
                >
                  Continue Shopping
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default function PaymentResultView({ outcome }: PaymentResultViewProps) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-4 py-16 sm:px-6">
          <div className="h-80 w-full animate-pulse rounded-3xl border border-zinc-200 bg-white" />
        </main>
      }
    >
      <PaymentResultContent outcome={outcome} />
    </Suspense>
  );
}
