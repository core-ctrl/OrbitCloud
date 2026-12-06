"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getErrorMessage, orbitApi } from "@/lib/orbit-api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertCircle,
  ArrowRight,
  Cloud,
  Globe,
  Loader2,
  Network,
  Server,
} from "lucide-react";

export default function OverviewPage() {
  const workloadsQuery = useQuery({
    queryKey: ["workloads"],
    queryFn: ({ signal }) => orbitApi.workloads.list(signal),
    refetchInterval: 10000,
  });

  const cfStatusQuery = useQuery({
    queryKey: ["cloudflare-status"],
    queryFn: ({ signal }) => orbitApi.cloudflare.status(signal),
    refetchInterval: 10000,
  });

  const tunnelStatusQuery = useQuery({
    queryKey: ["cloudflare-tunnel-status"],
    queryFn: ({ signal }) => orbitApi.cloudflare.tunnelStatus(signal),
    refetchInterval: 10000,
  });

  const workloads = workloadsQuery.data?.workloads ?? [];
  const runningCount = workloads.filter((w) => w.status === "RUNNING").length;
  const liveDomainsCount = workloads.reduce(
    (sum, w) => sum + w.domains.filter((d) => d.state === "LIVE").length,
    0
  );

  const cfConnected = Boolean(cfStatusQuery.data?.connected);
  const tunnel = tunnelStatusQuery.data;
  const tunnelConnected = Boolean(
    tunnel?.connected ||
      tunnel?.state === "CONNECTED" ||
      tunnel?.status === "CONNECTED"
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Orbit Node Overview
          </h1>
          <p className="text-sm text-muted-foreground">
            Self-hosted mini-PaaS status from real backend probes.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/networking">
            <Button variant="outline" size="sm" className="gap-1.5">
              <Network className="w-4 h-4" />
              Cloudflare &amp; Tunnel
            </Button>
          </Link>
          <Link href="/compute">
            <Button size="sm" className="gap-1.5">
              <Server className="w-4 h-4" />
              Deploy App
            </Button>
          </Link>
        </div>
      </div>

      {(workloadsQuery.isError ||
        cfStatusQuery.isError ||
        tunnelStatusQuery.isError) && (
        <div className="p-3 rounded-lg border border-red-500/30 bg-red-500/10 text-xs text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>
            {getErrorMessage(
              workloadsQuery.error ||
                cfStatusQuery.error ||
                tunnelStatusQuery.error
            )}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="glass border-border/60">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Cloud className="w-4 h-4 text-primary" />
              Cloudflare Connection
            </CardDescription>
            <CardTitle className="text-xl">
              {cfStatusQuery.isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : cfStatusQuery.isError ? (
                "Error"
              ) : cfConnected ? (
                "Connected"
              ) : (
                "Not connected"
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground space-y-2">
            <div className="font-mono">
              Zone:{" "}
              {cfStatusQuery.data?.zoneName ||
                cfStatusQuery.data?.zoneId ||
                "Not selected"}
            </div>
            <Link
              href="/networking"
              className="inline-flex items-center gap-1 text-primary hover:underline"
            >
              Configure Cloudflare <ArrowRight className="w-3 h-3" />
            </Link>
          </CardContent>
        </Card>

        <Card className="glass border-border/60">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Network className="w-4 h-4 text-primary" />
              cloudflared Tunnel
            </CardDescription>
            <CardTitle className="text-xl">
              {tunnelStatusQuery.isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : tunnelStatusQuery.isError ? (
                "Error"
              ) : (
                <Badge
                  variant="outline"
                  className={
                    tunnelConnected
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                      : "border-amber-500/40 bg-amber-500/15 text-amber-300"
                  }
                >
                  {tunnel?.state ||
                    tunnel?.status ||
                    (tunnelConnected ? "CONNECTED" : "DISCONNECTED")}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground space-y-2">
            <div className="font-mono">
              Connections:{" "}
              {tunnel?.connectionCount ?? tunnel?.connections ?? 0}
            </div>
            <Link
              href="/networking"
              className="inline-flex items-center gap-1 text-primary hover:underline"
            >
              Inspect tunnel logs <ArrowRight className="w-3 h-3" />
            </Link>
          </CardContent>
        </Card>

        <Card className="glass border-border/60">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-primary" />
              Workloads &amp; Live Domains
            </CardDescription>
            <CardTitle className="text-xl">
              {workloadsQuery.isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                `${runningCount} / ${workloads.length} running`
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground space-y-2">
            <div className="font-mono">Live domains: {liveDomainsCount}</div>
            <Link
              href="/compute"
              className="inline-flex items-center gap-1 text-primary hover:underline"
            >
              Open workloads <ArrowRight className="w-3 h-3" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
