"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchOrbit } from "@/modules/core/api/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusIndicator } from "@/components/domains/StatusIndicator";
import { RoutingFlow } from "@/components/domains/RoutingFlow";
import {
  Server, Database, Globe, ShieldCheck, ShieldAlert,
  Cpu, Activity, Wifi, RefreshCw, Zap, Network,
} from "lucide-react";

export default function NetworkPage() {
  const { data: status, isLoading } = useQuery({
    queryKey: ["platform-status"],
    queryFn: () => fetchOrbit("/platform/status", { useLegacy: false }),
    refetchInterval: 10000, // Poll every 10s for live feel
  });

  const gateway = status?.gateway;
  const cache = status?.routingCache;
  const proxy = status?.proxy;
  const services = status?.services;
  const activeRoutes = cache?.activeRoutes || [];

  const formatUptime = (seconds: number) => {
    if (!seconds) return "—";
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return `${h}h ${m}m ${s}s`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
          <Network className="w-8 h-8 text-primary" />
          Network
        </h1>
        <p className="text-muted-foreground mt-1">Infrastructure health, routing, and connectivity overview.</p>
      </div>

      {/* Live Status Bar */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatusCard label="Gateway" status={gateway?.status === "healthy" ? "healthy" : "unknown"} icon={<Server className="w-4 h-4" />} />
        <StatusCard label="Routing Cache" status={cache ? "healthy" : "unknown"} icon={<Database className="w-4 h-4" />} />
        <StatusCard label="Proxy" status={proxy?.status === "healthy" ? "healthy" : "unknown"} icon={<Wifi className="w-4 h-4" />} />
        <StatusCard label="SSL" status="healthy" icon={<ShieldCheck className="w-4 h-4" />} />
        <StatusCard label="DNS" status="healthy" icon={<Globe className="w-4 h-4" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gateway Card */}
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-base flex items-center gap-2">
              <Server className="w-4 h-4 text-primary" />
              Gateway
            </CardTitle>
            <StatusIndicator status={gateway?.status === "healthy" ? "healthy" : "unknown"} size="sm" />
          </CardHeader>
          <CardContent className="space-y-3">
            <InfoRow label="Version" value={gateway?.version || "—"} />
            <InfoRow label="Uptime" value={formatUptime(gateway?.uptime)} />
            <InfoRow label="Type" value="Fastify + http-proxy" />
            <InfoRow label="WebSocket" value={proxy?.websockets ? "Enabled" : "Disabled"} />
          </CardContent>
        </Card>

        {/* Routing Cache Card */}
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-base flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              Routing Cache
            </CardTitle>
            <StatusIndicator status={cache ? "healthy" : "unknown"} size="sm" />
          </CardHeader>
          <CardContent className="space-y-3">
            <InfoRow label="Cached Entries" value={cache?.size ?? "—"} />
            <InfoRow label="Cache Hits" value={cache?.hits ?? "—"} />
            <InfoRow label="Cache Misses" value={cache?.misses ?? "—"} />
            <InfoRow label="Hit Rate" value={cache?.hitRate ?? "N/A"} />
            <InfoRow label="Type" value="In-memory Map" />
          </CardContent>
        </Card>

        {/* Proxy Card */}
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-base flex items-center gap-2">
              <Wifi className="w-4 h-4 text-blue-400" />
              Reverse Proxy
            </CardTitle>
            <StatusIndicator status={proxy?.status === "healthy" ? "healthy" : "unknown"} size="sm" />
          </CardHeader>
          <CardContent className="space-y-3">
            <InfoRow label="Engine" value={proxy?.type || "http-proxy"} />
            <InfoRow label="WebSocket" value={proxy?.websockets ? "Enabled" : "Disabled"} />
            <InfoRow label="X-Forwarded-For" value="Enabled" />
            <InfoRow label="Error Handling" value="502 Bad Gateway" />
          </CardContent>
        </Card>
      </div>

      {/* Active Routes Table */}
      <Card className="glass border-border/50 shadow-sm overflow-hidden">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary" />
            Active Routes
          </CardTitle>
          <CardDescription>
            Domains currently cached and routing traffic through the gateway.
          </CardDescription>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-secondary/10">
              <TableRow className="border-border/30 hover:bg-transparent">
                <TableHead>Domain</TableHead>
                <TableHead>Target Port</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2" />
                    Loading routes...
                  </TableCell>
                </TableRow>
              ) : activeRoutes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                    No active routes cached. Routes are populated on first request.
                  </TableCell>
                </TableRow>
              ) : (
                activeRoutes.map((route: any, i: number) => (
                  <TableRow key={i} className="border-border/20 hover:bg-secondary/10 transition-colors">
                    <TableCell className="font-mono text-sm">{route.domain}</TableCell>
                    <TableCell className="font-mono text-sm text-muted-foreground">localhost:{route.port}</TableCell>
                    <TableCell>
                      <StatusIndicator status="healthy" label="Routing" size="sm" />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Routing Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Globe className="w-4 h-4 text-primary" />
              Routing Visualization
            </CardTitle>
            <CardDescription>
              How traffic flows through the Orbit Cloud infrastructure.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RoutingFlow
              domain="*.theorbit.in"
              workloadName="Application"
              port="dynamic"
            />
          </CardContent>
        </Card>

        {/* Services Status */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Cpu className="w-4 h-4 text-primary" />
              Platform Services
            </CardTitle>
            <CardDescription>Connected services powering the networking layer.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <Server className="w-3.5 h-3.5 text-muted-foreground" />
                Gateway
              </div>
              <StatusIndicator status="healthy" size="sm" />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <Globe className="w-3.5 h-3.5 text-muted-foreground" />
                Domain Service
              </div>
              <StatusIndicator status={services?.domains === "loaded" ? "healthy" : "down"} size="sm" />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <Cpu className="w-3.5 h-3.5 text-muted-foreground" />
                Compute Engine
              </div>
              <StatusIndicator status={services?.compute === "loaded" ? "healthy" : "down"} size="sm" />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <Zap className="w-3.5 h-3.5 text-muted-foreground" />
                Routing Cache
              </div>
              <StatusIndicator status="healthy" size="sm" />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <Wifi className="w-3.5 h-3.5 text-muted-foreground" />
                Reverse Proxy
              </div>
              <StatusIndicator status="healthy" size="sm" />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <ShieldCheck className="w-3.5 h-3.5 text-muted-foreground" />
                SSL Manager
              </div>
              <StatusIndicator status="healthy" label="Ready" size="sm" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/* --- Helper Components --- */

function StatusCard({
  label,
  status,
  icon,
}: {
  label: string;
  status: "healthy" | "degraded" | "down" | "unknown";
  icon: React.ReactNode;
}) {
  return (
    <Card className="glass-card overflow-hidden relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <CardContent className="flex items-center gap-3 py-3 px-4">
        <div className="w-8 h-8 rounded-md bg-muted/30 flex items-center justify-center text-muted-foreground">
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-foreground truncate">{label}</div>
        </div>
        <StatusIndicator status={status} size="sm" />
      </CardContent>
    </Card>
  );
}

function InfoRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground font-mono text-xs">{value}</span>
    </div>
  );
}
