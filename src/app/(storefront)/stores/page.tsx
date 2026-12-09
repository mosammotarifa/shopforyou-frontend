"use client";

import React, { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  RefreshCw,
  Search,
  Store as StoreIcon,
} from "lucide-react";
import { getStores } from "@/services/store.service";
import type { Store } from "@/types/store.types";
import { useAsyncData } from "@/lib/use-async-data";

const STATUS_BADGE: Record<Store["status"], string> = {
  approved: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-700",
  rejected: "bg-rose-50 text-rose-700",
  suspended: "bg-zinc-100 text-zinc-700",
};

export default function StoresDirectoryPage() {
  const [search, setSearch] = useState("");
  const fetchStores = useCallback(() => getStores(), []);
  const { data: stores, error, loading, refetch } = useAsyncData(
    fetchStores,
    "stores"
  );

  const filteredStores = (stores ?? []).filter((store) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      store.name.toLowerCase().includes(q) ||
      store.slug.toLowerCase().includes(q) ||
      (store.description?.toLowerCase().includes(q) ?? false)
    );
  });

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
            Verified Sellers
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-950">
            Seller Stores
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Discover independent brands and storefronts selling on ShopForYou.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search stores..."
            aria-label="Search stores"
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="rounded-2xl border border-zinc-200/80 bg-white p-5 space-y-4"
            >
              <div className="h-32 w-full animate-pulse rounded-xl bg-zinc-100" />
              <div className="h-5 w-1/2 animate-pulse rounded bg-zinc-100" />
              <div className="h-3 w-full animate-pulse rounded bg-zinc-100" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-rose-200 bg-rose-50/70 px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-rose-600 shadow-xs">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-zinc-950">
            Could not load stores
          </h2>
          <p className="mt-1 max-w-md text-xs text-zinc-600">{error}</p>
          <button
            type="button"
            onClick={refetch}
            className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : filteredStores.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-20 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <StoreIcon className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-zinc-950">
            No stores found
          </h2>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-zinc-500">
            {search.trim()
              ? `No stores matched "${search}".`
              : "Approved seller storefronts will appear here once created."}
          </p>
          <Link
            href="/sign-up"
            className="mt-5 inline-flex h-9 items-center rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
          >
            Open a Seller Store
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredStores.map((store) => (
            <Link
              key={store._id}
              href={`/stores/${store.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative h-32 w-full bg-zinc-950">
                {store.banner && (
                  <Image
                    src={store.banner}
                    alt={`${store.name} banner`}
                    width={600}
                    height={220}
                    unoptimized
                    className="h-full w-full object-cover opacity-85"
                  />
                )}
                <div className="absolute -bottom-5 left-5 flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border-2 border-white bg-zinc-900 text-amber-400 shadow-sm">
                  {store.logo ? (
                    <Image
                      src={store.logo}
                      alt={store.name}
                      width={48}
                      height={48}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <StoreIcon className="h-5 w-5" />
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5 pt-8">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="truncate text-base font-bold text-zinc-950 group-hover:text-indigo-600 transition-colors">
                    {store.name}
                  </h2>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${STATUS_BADGE[store.status]}`}
                  >
                    {store.status}
                  </span>
                </div>

                {store.description && (
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-500 line-clamp-2">
                    {store.description}
                  </p>
                )}

                <div className="mt-auto flex items-center justify-between pt-4 text-xs font-medium text-zinc-500">
                  <span>@{store.slug}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-zinc-950 group-hover:text-indigo-600">
                    Visit store
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
