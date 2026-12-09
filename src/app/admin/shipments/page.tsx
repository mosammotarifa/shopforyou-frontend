"use client";

import React, { useCallback, useState } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Truck,
} from "lucide-react";
import { getAllShipments } from "@/services/admin-shipment.service";
import type { ShipmentStatus } from "@/types/shipment.types";
import { useAsyncData } from "@/lib/use-async-data";

const SHIPMENT_FILTERS: { label: string; value: ShipmentStatus | "" }[] = [
  { label: "All", value: "" },
  { label: "Shipped", value: "shipped" },
  { label: "In Transit", value: "in_transit" },
  { label: "Out for Delivery", value: "out_for_delivery" },
  { label: "Delivered", value: "delivered" },
];

export default function AdminShipmentsPage() {
  const [statusFilter, setStatusFilter] = useState<ShipmentStatus | "">("");
  const [page, setPage] = useState(1);

  const fetchShipments = useCallback(
    () =>
      getAllShipments({
        status: statusFilter || undefined,
        page,
        limit: 15,
      }),
    [statusFilter, page]
  );

  const { data: res, error, loading, refetch } = useAsyncData(
    fetchShipments,
    `admin-shipments:${statusFilter}:${page}`
  );

  const shipments = res?.data.shipments ?? [];
  const totalPages = Math.max(1, res?.data.pagination.totalPages ?? 1);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
          Shipments
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Monitor marketplace carrier tracking numbers and delivery statuses.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
        {SHIPMENT_FILTERS.map((opt) => (
          <button
            key={opt.label}
            type="button"
            onClick={() => {
              setStatusFilter(opt.value);
              setPage(1);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              statusFilter === opt.value
                ? "bg-indigo-600 text-white"
                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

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
      ) : shipments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <Truck className="h-7 w-7 text-zinc-400" />
          <p className="mt-3 text-sm font-semibold text-zinc-950">
            No shipment records found
          </p>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-zinc-200/80 rounded-2xl border border-zinc-200/80 bg-white px-6 shadow-xs">
            {shipments.map((s) => (
              <li
                key={s._id}
                className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-bold text-zinc-950">
                    {s.courierName} · {s.trackingNumber}
                  </p>
                  <p className="text-xs text-zinc-500">
                    Sub-Order: {s.subOrderId} ·{" "}
                    {new Date(s.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                <span className="self-start rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-700 sm:self-center">
                  {s.status.replace(/_/g, " ")}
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
