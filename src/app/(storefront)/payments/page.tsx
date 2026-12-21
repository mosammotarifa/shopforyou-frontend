"use client";

import React, { Suspense, useCallback, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Loader2,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import {
  getMyPayments,
  getPaymentStatus,
  verifyStripeSession,
} from "@/services/payment.service";
import type { Payment } from "@/types/payment.types";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useToast } from "@/hooks/useToast";
import EmptyStateCard from "@/components/shared/EmptyStateCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatCurrency, formatDate } from "@/lib/utils";

function PaymentsContent() {
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status")?.toLowerCase() ?? "";
  const paymentIdParam = searchParams.get("paymentId") ?? "";
  const sessionIdParam =
    searchParams.get("session_id") ?? searchParams.get("sessionId") ?? "";

  const toast = useToast();
  const [lookupId, setLookupId] = useState(sessionIdParam || paymentIdParam);
  const [verifying, setVerifying] = useState(false);
  const [verifiedPayment, setVerifiedPayment] = useState<Payment | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const fetchBundle = useCallback(async () => {
    let initialVerification: Payment | null = null;
    let initialVerifyError: string | null = null;

    if (sessionIdParam) {
      try {
        initialVerification = await verifyStripeSession(sessionIdParam);
      } catch (err) {
        initialVerifyError =
          err instanceof Error
            ? err.message
            : "Could not verify Stripe session.";
      }
    } else if (paymentIdParam) {
      initialVerification = await getPaymentStatus(paymentIdParam).catch(
        () => null
      );
    }

    const payments = await getMyPayments();
    return { payments, initialVerification, initialVerifyError };
  }, [paymentIdParam, sessionIdParam]);

  const { data, error, loading, refetch } = useAsyncData(
    fetchBundle,
    `customer-payments:${sessionIdParam}:${paymentIdParam}`
  );

  const activeVerification = verifiedPayment ?? data?.initialVerification ?? null;
  const activeVerifyError = verifyError ?? data?.initialVerifyError ?? null;
  const payments = data?.payments ?? [];

  const handleVerify = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const id = lookupId.trim();
    if (!id) return;

    setVerifyError(null);
    setVerifying(true);
    try {
      const result = id.startsWith("cs_")
        ? await verifyStripeSession(id)
        : await getPaymentStatus(id);
      setVerifiedPayment(result);
      toast.success("Payment verified", `Status: ${result.status}`);
      refetch();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not verify payment.";
      setVerifyError(message);
      toast.error("Verification failed", message);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-indigo-600">
            <CreditCard className="h-3.5 w-3.5" />
            Payments &amp; Verification
          </span>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-950">
            My Payments
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Track Stripe and Cash on Delivery transactions and verify checkout
            status.
          </p>
        </div>

        <Link
          href="/orders"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-zinc-200 bg-white px-5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 transition-colors"
        >
          View Orders
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Checkout Redirect Result Banner */}
      {(statusParam === "success" ||
        activeVerification?.status === "success" ||
        activeVerification?.status === "paid") && (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <p className="font-semibold">Stripe payment confirmed</p>
            <p className="mt-0.5 text-xs text-emerald-800">
              Your transaction completed successfully. You can verify the
              receipt below or track delivery from My Orders.
            </p>
          </div>
        </div>
      )}

      {(statusParam === "failed" || statusParam === "cancelled") && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">
              Payment {statusParam === "cancelled" ? "cancelled" : "incomplete"}
            </p>
            <p className="mt-0.5 text-xs text-amber-800">
              No charge was finalized. You can retry payment anytime from{" "}
              <Link href="/checkout" className="font-semibold underline">
                Checkout
              </Link>{" "}
              or{" "}
              <Link href="/orders" className="font-semibold underline">
                My Orders
              </Link>
              .
            </p>
          </div>
        </div>
      )}

      {/* Payment Verification Tool */}
      <section className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4.5 w-4.5 text-indigo-600" />
          <h2 className="text-base font-semibold text-zinc-950">
            Verify Payment Status
          </h2>
        </div>

        <form
          onSubmit={handleVerify}
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="Enter Payment ID or Stripe Session ID (cs_...)..."
              aria-label="Payment ID or Stripe Session ID"
              className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-10 pr-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={verifying || !lookupId.trim()}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 transition-colors"
          >
            {verifying && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Verify Payment
          </button>
        </form>

        {activeVerifyError && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
            {activeVerifyError}
          </p>
        )}

        {activeVerification && (
          <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-zinc-950">
                  {activeVerification.transactionId ||
                    activeVerification.paymentId ||
                    activeVerification._id}
                </span>
                <StatusBadge status={activeVerification.status} />
              </div>
              <p className="mt-1 text-xs text-zinc-500">
                Order {activeVerification.orderId || "—"} ·{" "}
                {(activeVerification.paymentMethod || "stripe").toUpperCase()} ·{" "}
                {formatDate(
                  activeVerification.paidAt || activeVerification.createdAt
                )}
              </p>
            </div>
            <span className="text-base font-bold text-zinc-950">
              {formatCurrency(activeVerification.amount)}
            </span>
          </div>
        )}
      </section>

      {/* Payment History */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-zinc-950">Transaction History</h2>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-2xl border border-zinc-200 bg-white"
              />
            ))}
          </div>
        ) : error ? (
          <EmptyStateCard
            icon={<CreditCard className="h-5 w-5 text-indigo-600" />}
            title="No payment history loaded yet"
            description="Your Stripe and Cash on Delivery transactions will appear here once loaded."
            onRetry={refetch}
            actionHref="/checkout"
            actionLabel="Go to Checkout"
            rounded="3xl"
          />
        ) : payments.length === 0 ? (
          <EmptyStateCard
            icon={<CreditCard className="h-5 w-5 text-indigo-600" />}
            title="No payments recorded yet"
            description="Once you complete an order via Stripe or Cash on Delivery, payment receipts will show up here."
            actionHref="/products"
            actionLabel="Browse Products"
            rounded="3xl"
          />
        ) : (
          <ul className="divide-y divide-zinc-200/80 rounded-3xl border border-zinc-200/80 bg-white px-6 shadow-xs">
            {payments.map((payment) => (
              <li
                key={payment._id}
                className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-zinc-950">
                      {payment.transactionId || payment.paymentId || payment._id}
                    </span>
                    <StatusBadge status={payment.status} />
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">
                    Method: {(payment.paymentMethod || "stripe").toUpperCase()} ·
                    Order: {payment.orderId || "—"} ·{" "}
                    {formatDate(payment.paidAt || payment.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-base font-bold text-zinc-950">
                    {formatCurrency(payment.amount)}
                  </span>
                  <Link
                    href={`/orders/${payment.orderId}`}
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-zinc-200 px-3 text-xs font-semibold text-zinc-800 hover:bg-zinc-50"
                  >
                    Order
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default function PaymentsPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-64 animate-pulse rounded-3xl border border-zinc-200 bg-white" />
        </main>
      }
    >
      <PaymentsContent />
    </Suspense>
  );
}
