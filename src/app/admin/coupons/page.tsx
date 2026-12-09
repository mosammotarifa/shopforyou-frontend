"use client";

import React, { useCallback, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  RefreshCw,
  Ticket,
  Trash2,
} from "lucide-react";
import {
  createCoupon,
  deleteCoupon,
  getAllCoupons,
  updateCoupon,
} from "@/services/admin-coupon.service";
import type { CouponType } from "@/types/admin-coupon.types";
import { useAsyncData } from "@/lib/use-async-data";

export default function AdminCouponsPage() {
  const fetchCoupons = useCallback(
    () => getAllCoupons({ page: 1, limit: 20 }),
    []
  );
  const { data: res, error, loading, refetch } = useAsyncData(
    fetchCoupons,
    "admin-coupons"
  );

  const [showForm, setShowForm] = useState(false);
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<CouponType>("percentage");
  const [discountValue, setDiscountValue] = useState("15");
  const [minOrderAmount, setMinOrderAmount] = useState("0");
  const [startsAt, setStartsAt] = useState("2026-12-01");
  const [expiresAt, setExpiresAt] = useState("2027-01-31");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const coupons = res?.data.coupons ?? [];

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setNotice(null);
    setActionError(null);
    setSaving(true);
    try {
      await createCoupon({
        code: code.trim().toUpperCase(),
        description: description.trim(),
        type,
        discountValue: Number(discountValue),
        minOrderAmount: Number(minOrderAmount) || 0,
        startsAt: new Date(startsAt).toISOString(),
        expiresAt: new Date(expiresAt).toISOString(),
        isActive: true,
      });
      setShowForm(false);
      setCode("");
      setDescription("");
      setNotice("Coupon created.");
      refetch();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not create coupon."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (id: string, current: boolean) => {
    setNotice(null);
    setActionError(null);
    try {
      await updateCoupon(id, { isActive: !current });
      setNotice(`Coupon ${!current ? "activated" : "paused"}.`);
      refetch();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not update coupon."
      );
    }
  };

  const handleDelete = async (id: string) => {
    setNotice(null);
    setActionError(null);
    try {
      await deleteCoupon(id);
      setNotice("Coupon deleted.");
      refetch();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not delete coupon."
      );
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
            Coupons
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Create, toggle, and manage promotional discount codes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-500"
        >
          <Plus className="h-4 w-4" />
          Create Coupon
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Code (e.g., WELCOME15)"
              className="h-10 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm uppercase"
            />
            <select
              aria-label="Coupon type"
              value={type}
              onChange={(e) => setType(e.target.value as CouponType)}
              className="h-10 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed Amount ($)</option>
            </select>
            <input
              type="number"
              min="1"
              required
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              placeholder="Discount value"
              className="h-10 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm"
            />
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
              className="h-10 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm sm:col-span-3"
            />
            <input
              type="number"
              min="0"
              value={minOrderAmount}
              onChange={(e) => setMinOrderAmount(e.target.value)}
              placeholder="Min order ($)"
              className="h-10 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm"
            />
            <input
              type="date"
              required
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
              aria-label="Starts at"
              className="h-10 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm"
            />
            <input
              type="date"
              required
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              aria-label="Expires at"
              className="h-10 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="h-9 rounded-xl border border-zinc-200 px-4 text-xs font-semibold text-zinc-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-zinc-950 px-5 text-xs font-semibold text-white disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save Coupon
            </button>
          </div>
        </form>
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
      ) : coupons.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <Ticket className="h-7 w-7 text-zinc-400" />
          <p className="mt-3 text-sm font-semibold text-zinc-950">
            No coupons created
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-zinc-200/80 rounded-2xl border border-zinc-200/80 bg-white px-6 shadow-xs">
          {coupons.map((c) => (
            <li
              key={c._id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-zinc-950">
                    {c.code}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                      c.isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-zinc-100 text-zinc-600"
                    }`}
                  >
                    {c.isActive ? "Active" : "Paused"}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-zinc-500">
                  {c.type === "percentage"
                    ? `${c.discountValue}% off`
                    : `$${c.discountValue} off`}{" "}
                  · Used {c.usageCount} times · {c.description}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleActive(c._id, c.isActive)}
                  className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                >
                  {c.isActive ? "Pause" : "Activate"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(c._id)}
                  aria-label={`Delete ${c.code}`}
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
