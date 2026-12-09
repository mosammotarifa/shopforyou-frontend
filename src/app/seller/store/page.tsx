"use client";

import React, { useCallback, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  MapPin,
  Store as StoreIcon,
} from "lucide-react";
import { getCategories } from "@/services/category.service";
import {
  createStore,
  getMyStore,
  updateMyStore,
} from "@/services/store.service";
import type { Store } from "@/types/store.types";
import { useAsyncData } from "@/lib/use-async-data";

const STORE_STATUS_STYLE: Record<Store["status"], string> = {
  approved: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-800",
  rejected: "bg-rose-50 text-rose-700",
  suspended: "bg-zinc-100 text-zinc-700",
};

export default function SellerStorePage() {
  const fetchStoreBundle = useCallback(async () => {
    const [storeResult, categories] = await Promise.all([
      getMyStore().catch(() => null),
      getCategories().catch(() => []),
    ]);
    return {
      store: storeResult,
      categories: categories.filter((c) => c.isActive),
    };
  }, []);

  const { data, loading, refetch } = useAsyncData(
    fetchStoreBundle,
    "seller-my-store"
  );

  const existingStore = data?.store ?? null;
  const categories = data?.categories ?? [];

  const [nameInput, setNameInput] = useState<string | null>(null);
  const [descriptionInput, setDescriptionInput] = useState<string | null>(null);
  const [logo, setLogo] = useState("");
  const [banner, setBanner] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const resolvedName = nameInput ?? existingStore?.name ?? "";
  const resolvedDescription =
    descriptionInput ?? existingStore?.description ?? "";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSaved(null);
    setSaving(true);

    try {
      const payload = {
        name: resolvedName.trim(),
        description: resolvedDescription.trim(),
        ...(logo.trim() ? { logo: logo.trim() } : {}),
        ...(banner.trim() ? { banner: banner.trim() } : {}),
        ...(categoryId ? { categoryId } : {}),
        ...(address.trim() ? { address: address.trim() } : {}),
      };

      if (existingStore) {
        await updateMyStore(payload);
        setSaved("Store settings updated.");
      } else {
        await createStore(payload);
        setSaved("Store created and submitted for review.");
      }
      refetch();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save store details."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-800">
            <StoreIcon className="h-3.5 w-3.5" />
            Store Profile
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950">
            {existingStore ? existingStore.name : "Create Your Storefront"}
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            {existingStore
              ? `Store handle: /${existingStore.slug}`
              : "Set up your ShopForYou seller storefront to begin listing products."}
          </p>
        </div>

        {existingStore && (
          <span
            className={`inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1 text-xs font-semibold uppercase sm:self-center ${STORE_STATUS_STYLE[existingStore.status]}`}
          >
            {existingStore.status}
          </span>
        )}
      </div>

      {loading ? (
        <div className="h-72 animate-pulse rounded-2xl bg-white border border-zinc-200" />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs"
        >
          {saved && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {saved}
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="store-name"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Store name
              </label>
              <input
                id="store-name"
                type="text"
                required
                value={resolvedName}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Nordic Craft Studio"
                className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="store-category"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Primary category
              </label>
              <select
                id="store-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
              >
                <option value="">Select category (optional)</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="store-logo"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Logo URL (optional)
              </label>
              <input
                id="store-logo"
                type="url"
                value={logo}
                onChange={(e) => setLogo(e.target.value)}
                placeholder={existingStore?.logo || "https://..."}
                className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="store-banner"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Banner URL (optional)
              </label>
              <input
                id="store-banner"
                type="url"
                value={banner}
                onChange={(e) => setBanner(e.target.value)}
                placeholder={existingStore?.banner || "https://..."}
                className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="store-address"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Business address (optional)
              </label>
              <div className="relative mt-1.5">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="store-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Dhaka, Bangladesh"
                  className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-10 pr-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="store-description"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Store description
              </label>
              <textarea
                id="store-description"
                rows={4}
                required
                value={resolvedDescription}
                onChange={(e) => setDescriptionInput(e.target.value)}
                placeholder="Tell shoppers about your brand, products, and shipping policy..."
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 transition-colors"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {existingStore ? "Update Store Settings" : "Create Store"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
