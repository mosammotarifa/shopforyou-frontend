"use client";

import React, { useCallback, useState } from "react";
import {
  AlertCircle,
  BadgePercent,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import {
  getAllCommissions,
  updateCommissionStatus,
} from "@/services/admin-commission.service";
import type { CommissionStatus } from "@/types/commission.types";
import { useAsyncData } from "@/lib/use-async-data";

const COMMISSION_FILTERS: ("" | CommissionStatus)[] = [
  "",
  "pending",
  "approved",
  "paid",
  "cancelled",
];

export default function AdminCommissionsPage() {
  const [statusFilter, setStatusFilter] = useState<"" | CommissionStatus>("");
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchCommissions = useCallback(
    () =>
      getAllCommissions({
        status: statusFilter || undefined,
        page: 1,
        limit: 20,
      }),
    [statusFilter]
  );

  const { data: res, error, loading, refetch } = useAsyncData(
    fetchCommissions,
    `admin-commissions:${statusFilter}`
  );

  const summary = res?.data.summary;
  const commissions = res?.data.commissions ?? [];

  const handleStatusUpdate = async (
    id: string,
    status: "approved" | "paid" | "cancelled"
  ) => {
    setNotice(null);
    setActionError(null);
    try {
      const result = await updateCommissionStatus(id, { status });
      setNotice(result.message || `Commission updated to ${status}.`);
      refetch();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not update commission."
      );
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
          Commissions
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Audit platform commission fees and settle seller earnings.
        </p>
      </div>

      {summary && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Gross Sales", value: `$${summary.totalGrossAmount.toFixed(2)}` },
            { label: "Discounts", value: `$${summary.totalDiscountAmount.toFixed(2)}` },
            { label: "Platform Commission", value: `$${summary.totalCommissionAmount.toFixed(2)}` },
            { label: "Seller Earnings", value: `$${summary.totalSellerEarning.toFixed(2)}` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs"
            >
              <p className="text-xs font-medium text-zinc-500">{stat.label}</p>
              <p className="mt-2 text-2xl font-bold text-zinc-950">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
        {COMMISSION_FILTERS.map((st) => (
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
      ) : commissions.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <BadgePercent className="h-7 w-7 text-zinc-400" />
          <p className="mt-3 text-sm font-semibold text-zinc-950">
            No commission settlements recorded
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-zinc-200/80 rounded-2xl border border-zinc-200/80 bg-white px-6 shadow-xs">
          {commissions.map((item) => (
            <li
              key={item._id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-zinc-950">
                    Order #{item.orderId}
                  </span>
                  <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-700">
                    {item.status}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Commission: ${item.commissionAmount.toFixed(2)} (
                  {item.commissionRate}%) · Seller earning: $
                  {item.sellerEarning.toFixed(2)}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {(["approved", "paid", "cancelled"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    disabled={item.status === status}
                    onClick={() => handleStatusUpdate(item._id, status)}
                    className="rounded-lg border border-zinc-200 px-3 py-1 text-xs font-semibold capitalize text-zinc-700 hover:bg-zinc-50 disabled:opacity-45"
                  >
                    {status}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
