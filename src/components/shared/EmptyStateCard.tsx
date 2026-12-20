import React from "react";
import Link from "next/link";
import { ArrowRight, Inbox, RefreshCw } from "lucide-react";

interface EmptyStateCardProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  onRetry?: () => void;
  retryLabel?: string;
  actionHref?: string;
  actionLabel?: string;
  className?: string;
  compact?: boolean;
  rounded?: "2xl" | "3xl";
}

export default function EmptyStateCard({
  icon,
  title,
  description,
  onRetry,
  retryLabel = "Refresh",
  actionHref,
  actionLabel,
  className = "",
  compact = false,
  rounded = "2xl",
}: EmptyStateCardProps) {
  const radiusClass = rounded === "3xl" ? "rounded-3xl" : "rounded-2xl";
  const paddingClass = compact ? "px-5 py-12" : "px-6 py-16";

  return (
    <div
      className={`flex flex-col items-center justify-center border border-dashed border-zinc-300/90 bg-gradient-to-b from-white to-zinc-50/70 text-center shadow-xs ${radiusClass} ${paddingClass} ${className}`}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-600 ring-1 ring-zinc-200/70">
        {icon ?? <Inbox className="h-5 w-5" />}
      </div>

      <h2 className="mt-4 text-base font-semibold text-zinc-950">{title}</h2>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-zinc-500">
        {description}
      </p>

      {(onRetry || (actionHref && actionLabel)) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5 text-zinc-500" />
              {retryLabel}
            </button>
          )}
          {actionHref && actionLabel && (
            <Link
              href={actionHref}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
            >
              {actionLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
