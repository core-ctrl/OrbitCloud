"use client";

import { cn } from "@/lib/utils";

type StatusType = "healthy" | "degraded" | "down" | "pending" | "unknown";

const statusConfig: Record<StatusType, { color: string; pulse: boolean; label: string }> = {
  healthy:  { color: "bg-emerald-500", pulse: true,  label: "Healthy" },
  degraded: { color: "bg-amber-500",   pulse: true,  label: "Degraded" },
  down:     { color: "bg-red-500",     pulse: false, label: "Down" },
  pending:  { color: "bg-amber-400",   pulse: true,  label: "Pending" },
  unknown:  { color: "bg-zinc-500",    pulse: false, label: "Unknown" },
};

interface StatusIndicatorProps {
  status: StatusType;
  label?: string;
  className?: string;
  size?: "sm" | "md";
}

export function StatusIndicator({ status, label, className, size = "md" }: StatusIndicatorProps) {
  const config = statusConfig[status] || statusConfig.unknown;
  const dotSize = size === "sm" ? "w-1.5 h-1.5" : "w-2 h-2";
  const textSize = size === "sm" ? "text-[11px]" : "text-xs";

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <span className="relative flex">
        {config.pulse && (
          <span className={cn("absolute inline-flex h-full w-full rounded-full opacity-40 animate-ping", config.color)} />
        )}
        <span className={cn("relative inline-flex rounded-full", dotSize, config.color)} />
      </span>
      <span className={cn("font-medium", textSize, {
        "text-emerald-400": status === "healthy",
        "text-amber-400": status === "degraded" || status === "pending",
        "text-red-400": status === "down",
        "text-zinc-400": status === "unknown",
      })}>
        {label || config.label}
      </span>
    </div>
  );
}
