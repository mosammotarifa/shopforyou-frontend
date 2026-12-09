"use client";

import React, { useCallback, useState } from "react";
import {
  AlertCircle,
  BadgePercent,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { getMyCommissions } from "@/services/seller-commission.service";
import { useAsyncData } from "@/lib/use-async-data";

export default function SellerCommissionsPage() {
  const [page, setPage] = useState(1);

  const fetchCommissions = useCallback(
    () => getMyCommissions({ page, limit: 10 }),
    [page]
  );

  const { data, error, loading, refetch } = useAsyncData(
    fetchCommissions,
    `seller-commissions:${page}`
  );

  const commissions = data?.commissions ?? [];
  const totalPages = Math.max(1, data?.totalPages ?? 1);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
            Commissions &amp; Payouts
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            View marketplace commission breakdowns and settlement status.
          </p>
        </div>

        <span className="inline-flex items-center self-start rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 sm:self-center">
          Total Records: {data?.total ?? 0}
        </span>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-2xl bg-white border border-zinc-200"
            />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-12 text-center">
          <AlertCircle className="h-6 w-6 text-rose-600" />
          <p className="mt-2 text-sm font-semibold text-zinc-950">{error}</p>
          <button
            type="button"
            onClick={refetch}
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : commissions.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <BadgePercent className="h-7 w-7 text-zinc-400" />
          <p className="mt-3 text-sm font-medium text-zinc-900">
            No commission transactions yet
          </p>
          <p className="mt-1 max-w-sm text-xs text-zinc-500">
            Completed order settlements and payout transfers will appear here.
          </p>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-zinc-200/80 rounded-2xl border border-zinc-200/80 bg-white px-6 shadow-xs">
            {commissions.map((item) => (
              <li
                key={item._id}
                className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-zinc-950">
                      Order #{item.orderId}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                        item.status === "paid"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    Rate: {item.commissionRate}% ·{" "}
                    {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <span className="text-base font-bold text-zinc-950">
                  ${item.amount.toFixed(2)}
                </span>
              </li>
            ))}
          </ul>

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-zinc-500">
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium disabled:opacity-45"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium disabled:opacity-45"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
