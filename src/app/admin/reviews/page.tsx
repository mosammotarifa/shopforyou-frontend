"use client";

import React, { useCallback, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  MessageSquare,
  RefreshCw,
  Star,
  XCircle,
} from "lucide-react";
import {
  getAllReviews,
  updateAdminReviewStatus,
} from "@/services/admin-review.service";
import type { AdminReviewStatus } from "@/types/admin-review.types";
import { useAsyncData } from "@/lib/use-async-data";

const REVIEW_FILTERS: ("" | AdminReviewStatus)[] = [
  "",
  "pending",
  "approved",
  "rejected",
];

export default function AdminReviewsPage() {
  const [statusFilter, setStatusFilter] = useState<"" | AdminReviewStatus>("");
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchReviews = useCallback(
    () =>
      getAllReviews({
        status: statusFilter || undefined,
        page: 1,
        limit: 20,
      }),
    [statusFilter]
  );

  const { data: res, error, loading, refetch } = useAsyncData(
    fetchReviews,
    `admin-reviews:${statusFilter}`
  );

  const reviews = res?.data.reviews ?? [];

  const handleModeration = async (
    id: string,
    status: "approved" | "rejected"
  ) => {
    setNotice(null);
    setActionError(null);
    try {
      const result = await updateAdminReviewStatus(id, { status });
      setNotice(result.message || `Review ${status}.`);
      refetch();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not update review."
      );
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
          Reviews Moderation
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Approve or reject customer product reviews.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
        {REVIEW_FILTERS.map((st) => (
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
      ) : reviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <MessageSquare className="h-7 w-7 text-zinc-400" />
          <p className="mt-3 text-sm font-semibold text-zinc-950">
            No reviews found
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {reviews.map((review) => (
            <li
              key={review._id}
              className="flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-zinc-900">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {review.rating}/5
                  </span>
                  <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-zinc-700">
                    {review.status}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-zinc-800">{review.comment}</p>
                <p className="mt-1 text-xs text-zinc-400">
                  Product: {review.productId} ·{" "}
                  {new Date(review.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={review.status === "approved"}
                  onClick={() => handleModeration(review._id, "approved")}
                  className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white disabled:opacity-45"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approve
                </button>
                <button
                  type="button"
                  disabled={review.status === "rejected"}
                  onClick={() => handleModeration(review._id, "rejected")}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 px-3 text-xs font-semibold text-rose-600 disabled:opacity-45"
                >
                  <XCircle className="h-3.5 w-3.5" />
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
