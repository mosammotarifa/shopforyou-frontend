"use client";

import React, { Suspense, useCallback, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Loader2,
  PackageCheck,
  Plus,
  Truck,
} from "lucide-react";
import EmptyStateCard from "@/components/shared/EmptyStateCard";
import {
  createShipment,
  getMyShipments,
  updateShipmentStatus,
} from "@/services/shipment.service";
import type { ShipmentStatus } from "@/types/shipment.types";
import { useAsyncData } from "@/lib/use-async-data";

const SHIPMENT_STATUSES: ShipmentStatus[] = [
  "shipped",
  "in_transit",
  "out_for_delivery",
  "delivered",
];

function SellerShipmentsContent() {
  const searchParams = useSearchParams();
  const initialSubOrderId = searchParams.get("subOrderId") ?? "";

  const fetchShipments = useCallback(() => getMyShipments(), []);
  const { data: shipments, error, loading, refetch } = useAsyncData(
    fetchShipments,
    "seller-shipments"
  );

  const [showForm, setShowForm] = useState(Boolean(initialSubOrderId));
  const [subOrderId, setSubOrderId] = useState(initialSubOrderId);
  const [courierName, setCourierName] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [trackingUrl, setTrackingUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setActionError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      await createShipment({
        subOrderId: subOrderId.trim(),
        courierName: courierName.trim(),
        trackingNumber: trackingNumber.trim(),
        ...(trackingUrl.trim() ? { trackingUrl: trackingUrl.trim() } : {}),
      });
      setShowForm(false);
      setSubOrderId("");
      setCourierName("");
      setTrackingNumber("");
      setTrackingUrl("");
      setNotice("Shipment created.");
      refetch();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not create shipment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id: string, status: ShipmentStatus) => {
    setActionError(null);
    setNotice(null);
    try {
      await updateShipmentStatus(id, { status });
      setNotice(`Shipment updated to ${status.replace(/_/g, " ")}.`);
      refetch();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not update shipment."
      );
    }
  };

  const list = shipments ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
            Shipments
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Create carrier tracking records and update delivery milestones.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
        >
          <Plus className="h-4 w-4 text-amber-400" />
          New Shipment
        </button>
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

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              value={subOrderId}
              onChange={(e) => setSubOrderId(e.target.value)}
              placeholder="Sub-Order ID"
              className="h-10 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm"
            />
            <input
              type="text"
              required
              value={courierName}
              onChange={(e) => setCourierName(e.target.value)}
              placeholder="Courier (e.g., Pathao, DHL, FedEx)"
              className="h-10 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm"
            />
            <input
              type="text"
              required
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              placeholder="Tracking number"
              className="h-10 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm"
            />
            <input
              type="url"
              value={trackingUrl}
              onChange={(e) => setTrackingUrl(e.target.value)}
              placeholder="Tracking URL (optional)"
              className="h-10 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="h-9 rounded-xl border border-zinc-200 px-4 text-xs font-semibold text-zinc-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Create Shipment
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl bg-white border border-zinc-200"
            />
          ))}
        </div>
      ) : error ? (
        <EmptyStateCard
          icon={<Truck className="h-5 w-5 text-amber-600" />}
          title="No shipments loaded yet"
          description="Create a shipment above once orders are ready, and tracking records will appear here."
          onRetry={refetch}
          compact
        />
      ) : list.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <PackageCheck className="h-7 w-7 text-zinc-400" />
          <p className="mt-3 text-sm font-medium text-zinc-900">
            No active shipments
          </p>
          <p className="mt-1 max-w-sm text-xs text-zinc-500">
            Dispatched orders with carrier tracking numbers will appear here.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {list.map((shipment) => (
            <li
              key={shipment._id}
              className="flex flex-col gap-4 rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-indigo-600" />
                  <span className="text-sm font-bold text-zinc-950">
                    {shipment.courierName} · {shipment.trackingNumber}
                  </span>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-700">
                    {shipment.status.replace(/_/g, " ")}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-500">
                  Sub-Order: {shipment.subOrderId}
                  {shipment.trackingUrl && (
                    <>
                      {" · "}
                      <a
                        href={shipment.trackingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-indigo-600 underline"
                      >
                        Track link
                      </a>
                    </>
                  )}
                </p>
              </div>

              <select
                aria-label="Update shipment status"
                value={shipment.status}
                onChange={(e) =>
                  handleStatusChange(
                    shipment._id,
                    e.target.value as ShipmentStatus
                  )
                }
                className="h-9 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-xs font-semibold text-zinc-800"
              >
                {SHIPMENT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function SellerShipmentsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="h-24 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
        </div>
      }
    >
      <SellerShipmentsContent />
    </Suspense>
  );
}
