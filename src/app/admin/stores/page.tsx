"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Search,
  Store as StoreIcon,
  XCircle,
} from "lucide-react";
import EmptyStateCard from "@/components/shared/EmptyStateCard";
import {
  approveStore,
  getAllStores,
  rejectStore,
} from "@/services/admin-store.service";
import type { StoreStatus } from "@/types/store.types";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useToast } from "@/hooks/useToast";

const STORE_FILTERS: ("" | StoreStatus)[] = [
  "",
  "pending",
  "approved",
  "rejected",
  "suspended",
];

const STATUS_STYLE: Record<StoreStatus, string> = {
  approved: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-800",
  rejected: "bg-rose-50 text-rose-700",
  suspended: "bg-zinc-100 text-zinc-700",
};

export default function AdminStoresPage() {
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | StoreStatus>("");
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchStores = useCallback(
    () =>
      getAllStores({
        status: statusFilter || undefined,
      }),
    [statusFilter]
  );

  const { data: res, error, loading, refetch } = useAsyncData(
    fetchStores,
    `admin-stores:${statusFilter}`
  );

  const stores = (res?.data ?? []).filter((store) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      store.name.toLowerCase().includes(q) ||
      store.slug.toLowerCase().includes(q)
    );
  });

  const handleApprove = async (id: string) => {
    setNotice(null);
    setActionError(null);
    setBusyId(id);
    try {
      const result = await approveStore(id);
      const msg = result.message || "Store approved.";
      setNotice(msg);
      toast.success("Store approved", msg);
      refetch();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to approve store.";
      setActionError(msg);
      toast.error("Approval failed", msg);
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (id: string) => {
    if (!rejectionReason.trim()) {
      setActionError("Please enter a rejection reason.");
      return;
    }
    setNotice(null);
    setActionError(null);
    setBusyId(id);
    try {
      const result = await rejectStore(id, {
        rejectionReason: rejectionReason.trim(),
      });
      setRejectingId(null);
      setRejectionReason("");
      const msg = result.message || "Store rejected.";
      setNotice(msg);
      toast.info("Store rejected", msg);
      refetch();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to reject store.";
      setActionError(msg);
      toast.error("Rejection failed", msg);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
          Stores Management
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Review seller storefronts and approve or reject applications.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search stores..."
            aria-label="Search stores"
            className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-9 pr-3 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STORE_FILTERS.map((st) => (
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
        <div className="h-48 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
      ) : error ? (
        <EmptyStateCard
          icon={<StoreIcon className="h-5 w-5 text-amber-600" />}
          title="No seller stores loaded"
          description="Registered vendor storefronts and pending store applications will appear here once available."
          onRetry={refetch}
          compact
        />
      ) : stores.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <StoreIcon className="h-7 w-7 text-zinc-400" />
          <p className="mt-3 text-sm font-semibold text-zinc-950">
            No stores found
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {stores.map((store) => (
            <li
              key={store._id}
              className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-zinc-950">
                      {store.name}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${STATUS_STYLE[store.status]}`}
                    >
                      {store.status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    @{store.slug} · Created{" "}
                    {new Date(store.createdAt).toLocaleDateString()}
                  </p>
                  {store.description && (
                    <p className="mt-1 text-xs text-zinc-600">
                      {store.description}
                    </p>
                  )}
                  {store.rejectionReason && (
                    <p className="mt-1 text-xs text-rose-600">
                      Rejection reason: {store.rejectionReason}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    href={`/stores/${store.slug}`}
                    className="rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                  >
                    Preview
                  </Link>
                  {store.status !== "approved" && (
                    <button
                      type="button"
                      disabled={busyId === store._id}
                      onClick={() => handleApprove(store._id)}
                      className="inline-flex h-8 items-center gap-1 rounded-xl bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </button>
                  )}
                  {store.status !== "rejected" && (
                    <button
                      type="button"
                      disabled={busyId === store._id}
                      onClick={() => {
                        setRejectingId(store._id);
                        setRejectionReason("");
                      }}
                      className="inline-flex h-8 items-center gap-1 rounded-xl border border-rose-200 px-3 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  )}
                </div>
              </div>

              {rejectingId === store._id && (
                <div className="flex flex-col gap-2 rounded-xl bg-zinc-50 p-3 sm:flex-row">
                  <input
                    type="text"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Reason for rejecting this store..."
                    className="h-9 flex-1 rounded-lg border border-zinc-200 bg-white px-3 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleReject(store._id)}
                    className="h-9 rounded-lg bg-rose-600 px-4 text-xs font-semibold text-white"
                  >
                    Confirm Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => setRejectingId(null)}
                    className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-600"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
