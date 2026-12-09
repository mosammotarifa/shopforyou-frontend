"use client";

import React, { useCallback, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import {
  getAllRefunds,
  processAdminRefund,
  updateAdminRefundStatus,
  verifyAdminRefund,
} from "@/services/admin-refund.service";
import type { AdminRefundStatus } from "@/types/admin-refund.types";
import { useAsyncData } from "@/lib/use-async-data";

const REFUND_FILTERS: ("" | AdminRefundStatus)[] = [
  "",
  "requested",
  "approved",
  "processing",
  "completed",
  "rejected",
  "failed",
];

export default function AdminRefundsPage() {
  const [statusFilter, setStatusFilter] = useState<"" | AdminRefundStatus>("");
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchRefunds = useCallback(
    () =>
      getAllRefunds({
        status: statusFilter || undefined,
        page: 1,
        limit: 20,
      }),
    [statusFilter]
  );

  const { data: res, error, loading, refetch } = useAsyncData(
    fetchRefunds,
    `admin-refunds:${statusFilter}`
  );

  const refunds = res?.data.refunds ?? [];

  const runAction = async (fn: () => Promise<{ message: string }>) => {
    setNotice(null);
    setActionError(null);
    try {
      const result = await fn();
      setNotice(result.message || "Refund updated.");
      refetch();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Refund action failed."
      );
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
          Refunds Management
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Review return requests, process gateway refunds, and verify payouts.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
        {REFUND_FILTERS.map((st) => (
          <button
            key={st || "all"}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
              statusFilter === st
                ? "bg-indigo-600 text-white"
                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70"
            }`}
          >
            {st || "All"}
          </button>
        ))}
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {notice}
        </div>
      )}
      {actionError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-white border border-zinc-200" />
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-12 text-center">
          <AlertCircle className="h-6 w-6 text-rose-600" />
          <p className="mt-2 text-sm font-semibold text-zinc-950">{error}</p>
          <button
            type="button"
            onClick={refetch}
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : refunds.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <RotateCcw className="h-7 w-7 text-zinc-400" />
          <p className="mt-3 text-sm font-semibold text-zinc-950">
            No refund requests found
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {refunds.map((refund) => (
            <li
              key={refund._id}
              className="flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-zinc-950">
                    Order #{refund.orderId}
                  </span>
                  <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-700">
                    {refund.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-600">
                  Amount: ${refund.amount.toFixed(2)} · Reason: {refund.reason}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    runAction(() =>
                      updateAdminRefundStatus(refund._id, { status: "approved" })
                    )
                  }
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => runAction(() => processAdminRefund(refund._id))}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  Process
                </button>
                <button
                  type="button"
                  onClick={() => runAction(() => verifyAdminRefund(refund._id))}
                  className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                >
                  Verify
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runAction(() =>
                      updateAdminRefundStatus(refund._id, { status: "rejected" })
                    )
                  }
                  className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  Reject
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
