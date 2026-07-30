"use client";

import { cn } from "@/lib/utils";
import { StatusIndicator } from "./StatusIndicator";
import { Globe, Server, Database, Cpu, ArrowDown } from "lucide-react";

interface RoutingFlowProps {
  domain?: string;
  port?: number | string;
  workloadName?: string;
  gatewayStatus?: "healthy" | "degraded" | "down";
  cacheStatus?: "healthy" | "degraded" | "down";
  computeStatus?: "healthy" | "degraded" | "down";
  className?: string;
  compact?: boolean;
}

function FlowNode({
  icon,
  label,
  sublabel,
  status,
  highlight,
}: {
  icon: React.ReactNode;
  label: string;
  sublabel?: string;
  status?: "healthy" | "degraded" | "down";
  highlight?: boolean;
}) {
  return (
    <div className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-lg border transition-all",
      highlight
        ? "border-primary/40 bg-primary/5"
        : "border-border/40 bg-card/40",
    )}>
      <div className={cn(
        "flex items-center justify-center w-8 h-8 rounded-md",
        highlight ? "bg-primary/15 text-primary" : "bg-muted/50 text-muted-foreground"
      )}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-foreground truncate">{label}</div>
        {sublabel && (
          <div className="text-[11px] text-muted-foreground font-mono truncate">{sublabel}</div>
        )}
      </div>
      {status && <StatusIndicator status={status} size="sm" />}
    </div>
  );
}

function FlowArrow() {
  return (
    <div className="flex justify-center py-1">
      <div className="flex flex-col items-center">
        <div className="w-px h-3 bg-border/60" />
        <ArrowDown className="w-3.5 h-3.5 text-muted-foreground/50" />
      </div>
    </div>
  );
}

export function RoutingFlow({
  domain = "example.com",
  port = "—",
  workloadName = "workload",
  gatewayStatus = "healthy",
  cacheStatus = "healthy",
  computeStatus = "healthy",
  className,
  compact = false,
}: RoutingFlowProps) {
  return (
    <div className={cn("flex flex-col", className)}>
      <FlowNode
        icon={<Globe className="w-4 h-4" />}
        label="Internet"
        sublabel={domain}
        highlight
      />
      <FlowArrow />
      <FlowNode
        icon={<Server className="w-4 h-4" />}
        label="Gateway"
        sublabel="Fastify + http-proxy"
        status={gatewayStatus}
      />
      <FlowArrow />
      <FlowNode
        icon={<Database className="w-4 h-4" />}
        label="Routing Cache"
        sublabel="In-memory Map"
        status={cacheStatus}
      />
      <FlowArrow />
      <FlowNode
        icon={<Cpu className="w-4 h-4" />}
        label={workloadName}
        sublabel={`localhost:${port}`}
        status={computeStatus}
        highlight
      />
    </div>
  );
}
