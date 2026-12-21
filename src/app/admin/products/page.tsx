"use client";

import React, { useCallback, useState } from "react";
import {
  CheckCircle2,
  Package,
  XCircle,
} from "lucide-react";
import EmptyStateCard from "@/components/shared/EmptyStateCard";
import { getAllStores } from "@/services/admin-store.service";
import {
  approveProduct,
  getPendingProducts,
  rejectProduct,
} from "@/services/admin-product.service";
import { useAsyncData } from "@/lib/use-async-data";

export default function AdminProductsPage() {
  const fetchPending = useCallback(async () => {
    const [pendingRes, storesRes] = await Promise.all([
      getPendingProducts(),
      getAllStores().catch(() => null),
    ]);
    const storeNameMap = new Map(
      (storesRes?.data ?? []).map((s) => [s._id, s.name])
    );
    return {
      ...pendingRes,
      storeNameMap,
    };
  }, []);
  const { data: res, error, loading, refetch } = useAsyncData(
    fetchPending,
    "admin-pending-products"
  );

  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const products = res?.data ?? [];

  const handleApprove = async (productId: string) => {
    setNotice(null);
    setActionError(null);
    setBusyId(productId);
    try {
      const result = await approveProduct(productId);
      setNotice(result.message || "Product approved.");
      refetch();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to approve product."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (productId: string) => {
    if (!rejectReason.trim()) {
      setActionError("Please enter a rejection reason.");
      return;
    }
    setNotice(null);
    setActionError(null);
    setBusyId(productId);
    try {
      const result = await rejectProduct(productId, {
        reason: rejectReason.trim(),
      });
      setRejectingId(null);
      setRejectReason("");
      setNotice(result.message || "Product rejected.");
      refetch();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to reject product."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
          Pending Product Moderation
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Review newly submitted seller listings and approve or reject them.
        </p>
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
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl bg-white border border-zinc-200"
            />
          ))}
        </div>
      ) : error ? (
        <EmptyStateCard
          icon={<Package className="h-5 w-5 text-indigo-600" />}
          title="No pending product queue loaded"
          description="Products submitted by sellers for moderation will appear here once available."
          onRetry={refetch}
          compact
        />
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <Package className="h-7 w-7 text-zinc-400" />
          <p className="mt-3 text-sm font-semibold text-zinc-950">
            No pending products to review
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {products.map((product) => (
            <li
              key={product._id}
              className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-base font-bold text-zinc-950">
                    {product.name}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {product.brand || "Unbranded"} · {(product.variants ?? []).length}{" "}
                    variant(s) · Store:{" "}
                    <span className="font-medium text-zinc-700">
                      {res?.storeNameMap.get(product.storeId) || product.storeId}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === product._id}
                    onClick={() => handleApprove(product._id)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={busyId === product._id}
                    onClick={() => {
                      setRejectingId(product._id);
                      setRejectReason("");
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-rose-200 px-4 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </button>
                </div>
              </div>

              {rejectingId === product._id && (
                <div className="flex flex-col gap-2 rounded-xl bg-zinc-50 p-3 sm:flex-row">
                  <input
                    type="text"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Reason for rejecting this product..."
                    className="h-9 flex-1 rounded-lg border border-zinc-200 bg-white px-3 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleReject(product._id)}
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
