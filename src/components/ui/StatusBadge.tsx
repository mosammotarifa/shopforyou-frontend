import React from "react";
import { GENERIC_STATUS_STYLES } from "@/constants";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  const key = status.toLowerCase();
  const tone =
    GENERIC_STATUS_STYLES[key] ??
    "bg-zinc-100 text-zinc-700 ring-zinc-200/80";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset",
        tone,
        className
      )}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}
