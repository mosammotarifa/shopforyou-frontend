"use client";

import React, { useState } from "react";
import { Search } from "lucide-react";

export interface AdminStatCard {
  label: string;
  value: string;
  note?: string;
}

interface AdminSectionShellProps {
  title: string;
  description: string;
  searchPlaceholder: string;
  filters?: readonly string[];
  stats?: AdminStatCard[];
  emptyTitle: string;
  emptyDescription: string;
  emptyIcon: React.ReactNode;
  headerAction?: React.ReactNode;
  children?: React.ReactNode;
}

/**
 * Shared management shell for Admin Dashboard sections (header, stats, filters, empty state).
 */
export default function AdminSectionShell({
  title,
  description,
  searchPlaceholder,
  filters,
  stats,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  headerAction,
  children,
}: AdminSectionShellProps) {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>(
    filters?.[0] ?? "All"
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
            {title}
          </h2>
          <p className="mt-1 text-sm text-zinc-500">{description}</p>
        </div>
        {headerAction && <div className="shrink-0">{headerAction}</div>}
      </div>

      {stats && stats.length > 0 && (
        <div
          className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
            stats.length >= 4 ? "xl:grid-cols-4" : "lg:grid-cols-3"
          }`}
        >
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs"
            >
              <p className="text-xs font-medium text-zinc-500">{stat.label}</p>
              <p className="mt-2 text-2xl font-bold text-zinc-950">
                {stat.value}
              </p>
              {stat.note && (
                <p className="mt-1 text-xs text-zinc-400">{stat.note}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {children}

      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-600 focus:bg-white focus:outline-none"
          />
        </div>

        {filters && filters.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeFilter === filter
                    ? "bg-indigo-600 text-white"
                    : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          {emptyIcon}
        </div>
        <h3 className="mt-4 text-base font-semibold text-zinc-950">
          {emptyTitle}
        </h3>
        <p className="mt-1 max-w-md text-xs leading-relaxed text-zinc-500">
          {emptyDescription}
        </p>
      </div>
    </div>
  );
}
