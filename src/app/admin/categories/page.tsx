"use client";

import React, { useCallback, useState } from "react";
import { AlertCircle, FolderTree, RefreshCw, Search } from "lucide-react";
import { getCategories } from "@/services/category.service";
import { useAsyncData } from "@/lib/use-async-data";

export default function AdminCategoriesPage() {
  const [search, setSearch] = useState("");
  const fetchCategories = useCallback(() => getCategories(), []);
  const { data: categories, error, loading, refetch } = useAsyncData(
    fetchCategories,
    "admin-categories"
  );

  const filtered = (categories ?? []).filter((cat) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      cat.name.toLowerCase().includes(q) ||
      cat.slug.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
            Categories
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            View marketplace categories synced from <code className="font-mono">/api/categories</code>.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories..."
            aria-label="Search categories"
            className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-9 pr-3 text-sm"
          />
        </div>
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
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <FolderTree className="h-7 w-7 text-zinc-400" />
          <p className="mt-3 text-sm font-semibold text-zinc-950">
            No categories found
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-zinc-200/80 rounded-2xl border border-zinc-200/80 bg-white px-6 shadow-xs">
          {filtered.map((cat) => (
            <li
              key={cat._id}
              className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-sm font-bold text-zinc-950">{cat.name}</p>
                <p className="text-xs text-zinc-500">
                  /{cat.slug}
                  {cat.description ? ` · ${cat.description}` : ""}
                </p>
              </div>
              <span
                className={`self-start rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase sm:self-center ${
                  cat.isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-zinc-100 text-zinc-600"
                }`}
              >
                {cat.isActive ? "Active" : "Inactive"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
