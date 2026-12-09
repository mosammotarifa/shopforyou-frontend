"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  FolderTree,
  RefreshCw,
  Search,
} from "lucide-react";
import { getCategories } from "@/services/category.service";
import type { Category } from "@/types/category.types";

export default function CategoriesPage() {
  const [search, setSearch] = useState("");
  const [reloadToken, setReloadToken] = useState(0);
  const [state, setState] = useState<{
    categories: Category[];
    error: string | null;
    resolvedToken: number;
  }>({
    categories: [],
    error: null,
    resolvedToken: -1,
  });

  useEffect(() => {
    let cancelled = false;
    getCategories()
      .then((data) => {
        if (!cancelled) {
          setState({
            categories: data.filter((cat) => cat.isActive),
            error: null,
            resolvedToken: reloadToken,
          });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setState({
            categories: [],
            error:
              err instanceof Error
                ? err.message
                : "Unable to load categories right now.",
            resolvedToken: reloadToken,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  const loading = state.resolvedToken !== reloadToken;
  const { categories, error } = state;

  const filteredCategories = categories.filter((category) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      category.name.toLowerCase().includes(q) ||
      category.slug.toLowerCase().includes(q) ||
      (category.description?.toLowerCase().includes(q) ?? false)
    );
  });

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-indigo-600">
            <FolderTree className="h-3.5 w-3.5" />
            Departments
          </span>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-950">
            Shop by Category
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Explore active ShopForYou departments and jump straight to filtered
            products.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories..."
            aria-label="Search categories"
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-5 space-y-4"
            >
              <div className="h-36 w-full animate-pulse rounded-xl bg-zinc-100" />
              <div className="h-5 w-2/3 animate-pulse rounded bg-zinc-100" />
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
            Could not load categories
          </h2>
          <p className="mt-1 max-w-md text-xs text-zinc-600">{error}</p>
          <button
            type="button"
            onClick={() => setReloadToken((t) => t + 1)}
            className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <FolderTree className="h-8 w-8 text-zinc-400" />
          <h2 className="mt-4 text-base font-semibold text-zinc-950">
            No categories found
          </h2>
          <p className="mt-1 max-w-sm text-xs text-zinc-500">
            {search.trim()
              ? `No categories matched "${search}".`
              : "Active marketplace categories will appear here once added."}
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredCategories.map((category) => (
            <Link
              key={category._id}
              href={`/products?categoryId=${category._id}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative flex h-40 w-full items-center justify-center overflow-hidden bg-zinc-950 text-white">
                {category.image ? (
                  <Image
                    src={category.image}
                    alt={category.name}
                    width={400}
                    height={240}
                    unoptimized
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <FolderTree className="h-10 w-10 text-amber-400" />
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-zinc-950 group-hover:text-indigo-600 transition-colors">
                    {category.name}
                  </h2>
                  <ArrowRight className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-hover:translate-x-1 group-hover:text-indigo-600" />
                </div>
                {category.description && (
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-500 line-clamp-2">
                    {category.description}
                  </p>
                )}
                <span className="mt-auto pt-4 text-[11px] font-medium text-zinc-400">
                  /{category.slug}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
