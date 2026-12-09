"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { getMyRefunds, requestRefund } from "@/services/refund.service";
import type { RefundStatus } from "@/types/refund.types";
import { useAsyncData } from "@/lib/use-async-data";

const REFUND_FILTERS: { label: string; value: RefundStatus | "" }[] = [
  { label: "All", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Processing", value: "processing" },
  { label: "Refunded", value: "refunded" },
  { label: "Rejected", value: "rejected" },
];

const REFUND_BADGE: Record<RefundStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-sky-50 text-sky-700",
  processing: "bg-indigo-50 text-indigo-700",
  refunded: "bg-emerald-50 text-emerald-700",
  rejected: "bg-rose-50 text-rose-700",
};

export default function AccountRefundsPage() {
  const [statusFilter, setStatusFilter] = useState<RefundStatus | "">("");
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitNotice, setSubmitNotice] = useState<string | null>(null);

  const fetchRefunds = useCallback(
    () =>
      getMyRefunds({
        page: 1,
        limit: 20,
        status: statusFilter || undefined,
      }),
    [statusFilter]
  );

  const { data, error, loading, refetch } = useAsyncData(
    fetchRefunds,
    `refunds:${statusFilter}`
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!orderId.trim() || !reason.trim()) return;
    setSubmitError(null);
    setSubmitNotice(null);
    setSubmitting(true);
    try {
      await requestRefund({
        orderId: orderId.trim(),
        reason: reason.trim(),
        description: description.trim() || undefined,
      });
      setShowRequestForm(false);
      setOrderId("");
      setReason("");
      setDescription("");
      setSubmitNotice("Refund request submitted.");
      refetch();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Could not submit refund request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const refunds = data?.refunds ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-zinc-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950">
            Refunds &amp; Returns
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Track the status of your return claims and refund payouts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowRequestForm((prev) => !prev)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            Request Refund
          </button>
          <Link
            href="/orders"
            className="inline-flex h-9 items-center rounded-full border border-zinc-200 px-4 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
          >
            View Orders
          </Link>
        </div>
      </div>

      {submitNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {submitNotice}
        </div>
      )}
      {submitError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {submitError}
        </div>
      )}

      {showRequestForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="refund-order-id"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Order ID
              </label>
              <input
                id="refund-order-id"
                type="text"
                required
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="Order ID"
                className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="refund-reason"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Reason
              </label>
              <input
                id="refund-reason"
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Damaged on arrival"
                className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="refund-desc"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Description (optional)
              </label>
              <textarea
                id="refund-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the issue..."
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white p-3 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowRequestForm(false)}
              className="h-9 rounded-full border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Submit Request
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        {REFUND_FILTERS.map((opt) => (
          <button
            key={opt.label}
            type="button"
            onClick={() => setStatusFilter(opt.value)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              statusFilter === opt.value
                ? "bg-zinc-950 text-white"
                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-950"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-2xl bg-zinc-100"
            />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70 px-4 py-12 text-center">
          <AlertCircle className="h-6 w-6 text-rose-600" />
          <p className="mt-2 text-sm font-semibold text-zinc-950">{error}</p>
          <button
            type="button"
            onClick={refetch}
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-4 text-xs font-semibold text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : refunds.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 px-4 py-12 text-center">
          <RotateCcw className="h-6 w-6 text-zinc-400" />
          <p className="mt-3 text-sm font-medium text-zinc-900">
            No {statusFilter ? `${statusFilter} ` : ""}refund requests
          </p>
          <p className="mt-1 max-w-sm text-xs text-zinc-500">
            Need to return an item? Submit a request above or from{" "}
            <Link
              href="/orders"
              className="font-semibold text-indigo-600 hover:underline"
            >
              My Orders
            </Link>
            .
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {refunds.map((refund) => (
            <li
              key={refund._id}
              className="flex flex-col gap-2 rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/orders/${refund.orderId}`}
                    className="text-sm font-semibold text-zinc-950 hover:text-indigo-600"
                  >
                    Order #{refund.orderId}
                  </Link>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${REFUND_BADGE[refund.status]}`}
                  >
                    {refund.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-600">{refund.reason}</p>
                {refund.description && (
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {refund.description}
                  </p>
                )}
              </div>

              <div className="text-left sm:text-right">
                <p className="text-sm font-bold text-zinc-950">
                  ${refund.amount.toFixed(2)}
                </p>
                <p className="text-[11px] text-zinc-400">
                  {new Date(refund.createdAt).toLocaleDateString()}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
