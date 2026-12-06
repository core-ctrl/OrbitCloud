"use client";

import * as React from "react";
import {
  getErrorMessage,
  orbitApi,
  type DomainAttachment,
  type DomainState,
} from "@/lib/orbit-api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  Plus,
  RefreshCw,
  XCircle,
} from "lucide-react";

const TIMELINE_STEPS: DomainState[] = [
  "PENDING",
  "DNS_OK",
  "TUNNEL_CONNECTED",
  "LIVE",
];

const STEP_LABELS: Record<DomainState, string> = {
  PENDING: "Pending",
  DNS_OK: "DNS OK",
  TUNNEL_CONNECTED: "Tunnel Connected",
  LIVE: "Live",
  ERROR: "Error",
};

const HOSTNAME_REGEX =
  /^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$/;

interface DomainAttachSectionProps {
  workloadId: string;
  domains: DomainAttachment[];
  onRefreshWorkload: () => Promise<unknown>;
}

export function DomainAttachSection({
  workloadId,
  domains: initialDomains,
  onRefreshWorkload,
}: DomainAttachSectionProps) {
  const [hostnameInput, setHostnameInput] = React.useState("");
  const [isAttaching, setIsAttaching] = React.useState(false);
  const [attachError, setAttachError] = React.useState<string | null>(null);
  const [attachSuccess, setAttachSuccess] = React.useState<string | null>(null);
  const [probingId, setProbingId] = React.useState<string | null>(null);
  const [probeErrors, setProbeErrors] = React.useState<Record<string, string>>({});
  const [polledDomains, setPolledDomains] = React.useState<
    Record<string, DomainAttachment>
  >({});

  const mergedDomains = React.useMemo(
    () =>
      initialDomains.map((d) => polledDomains[d.id] || d),
    [initialDomains, polledDomains]
  );

  // Poll /api/v1/domains/:domainId/status while any domain is progressing.
  React.useEffect(() => {
    const inProgress = mergedDomains.filter(
      (d) => d.state !== "LIVE" && d.state !== "ERROR"
    );
    if (inProgress.length === 0) return;

    const controller = new AbortController();
    const timer = setInterval(async () => {
      for (const dom of inProgress) {
        try {
          const res = await orbitApi.domains.getStatus(dom.id, controller.signal);
          if (controller.signal.aborted) return;
          setPolledDomains((prev) => ({ ...prev, [dom.id]: res.domain }));
        } catch {
          // Keep polling; individual probe errors are surfaced via Retry check or workload refresh.
        }
      }
    }, 3000);

    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [mergedDomains]);

  const handleAttach = async (e: React.FormEvent) => {
    e.preventDefault();
    setAttachError(null);
    setAttachSuccess(null);

    const normalized = hostnameInput.trim().toLowerCase();
    if (!HOSTNAME_REGEX.test(normalized)) {
      setAttachError("Enter a valid subdomain hostname (e.g. myapp.example.com).");
      return;
    }

    setIsAttaching(true);
    try {
      const res = await orbitApi.domains.attach(workloadId, normalized);
      setPolledDomains((prev) => ({
        ...prev,
        [res.domain.id]: res.domain,
      }));
      setHostnameInput("");
      setAttachSuccess(`Attached ${res.domain.hostname} (${res.domain.state}).`);
      await onRefreshWorkload();
    } catch (err) {
      setAttachError(getErrorMessage(err));
    } finally {
      setIsAttaching(false);
    }
  };

  const handleRetryCheck = async (domainId: string) => {
    setProbingId(domainId);
    setProbeErrors((prev) => {
      const next = { ...prev };
      delete next[domainId];
      return next;
    });
    try {
      const res = await orbitApi.domains.probe(domainId);
      setPolledDomains((prev) => ({ ...prev, [domainId]: res.domain }));
      await onRefreshWorkload();
    } catch (err) {
      setProbeErrors((prev) => ({
        ...prev,
        [domainId]: getErrorMessage(err),
      }));
    } finally {
      setProbingId(null);
    }
  };

  return (
    <Card className="glass border-border/60">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Globe className="w-4 h-4 text-primary" />
          Public Domains & Tunnel Timeline
        </CardTitle>
        <CardDescription>
          Attach a subdomain under your connected Cloudflare zone. Status updates
          from real DNS, tunnel, and HTTPS probes.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleAttach} className="flex flex-col sm:flex-row gap-2">
          <Input
            placeholder="myapp.example.com"
            value={hostnameInput}
            onChange={(e) => setHostnameInput(e.target.value)}
            disabled={isAttaching}
            className="font-mono text-sm bg-black/40 border-white/10"
          />
          <Button type="submit" disabled={isAttaching} className="gap-1.5 shrink-0">
            {isAttaching ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Attaching...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Attach Domain
              </>
            )}
          </Button>
        </form>

        {attachError && (
          <div className="p-3 rounded-md border border-red-500/30 bg-red-500/10 text-xs text-red-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{attachError}</span>
          </div>
        )}
        {attachSuccess && (
          <div className="p-3 rounded-md border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-300">
            {attachSuccess}
          </div>
        )}

        {mergedDomains.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border/60 p-6 text-center text-sm text-muted-foreground">
            No domains attached to this workload yet.
          </div>
        ) : (
          <div className="space-y-3">
            {mergedDomains.map((dom) => {
              const isLive = dom.state === "LIVE" && Boolean(dom.publicUrl);
              const isError = dom.state === "ERROR";
              const currentIdx = TIMELINE_STEPS.indexOf(dom.state);
              const probeErr = probeErrors[dom.id];

              return (
                <div
                  key={dom.id}
                  className="rounded-lg border border-border/60 bg-black/30 p-4 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-sm text-foreground">
                          {dom.hostname}
                        </span>
                        <Badge
                          variant="outline"
                          className={`font-mono text-[10px] ${
                            isLive
                              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                              : isError
                                ? "border-red-500/40 bg-red-500/15 text-red-300"
                                : "border-amber-500/40 bg-amber-500/15 text-amber-300"
                          }`}
                        >
                          {dom.state}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground font-mono">
                        {dom.publicUrl || `https://${dom.hostname}`}
                        {dom.httpStatus !== null && ` · HTTP ${dom.httpStatus}`}
                        {dom.lastProbeAt &&
                          ` · Checked ${new Date(dom.lastProbeAt).toLocaleTimeString()}`}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={probingId === dom.id}
                        onClick={() => handleRetryCheck(dom.id)}
                        className="gap-1.5 text-xs"
                      >
                        {probingId === dom.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <RefreshCw className="w-3.5 h-3.5" />
                        )}
                        Retry check
                      </Button>

                      {isLive && dom.publicUrl ? (
                        <a
                          href={dom.publicUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button size="sm" className="gap-1.5 text-xs">
                            Open domain
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Button>
                        </a>
                      ) : (
                        <Button
                          size="sm"
                          disabled
                          className="gap-1.5 text-xs"
                          title="Enabled only once domain state is LIVE"
                        >
                          Open domain
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Timeline */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    {TIMELINE_STEPS.map((step, idx) => {
                      const reached = !isError && currentIdx >= idx;
                      return (
                        <div
                          key={step}
                          className={`rounded-md border px-2.5 py-2 text-xs flex items-center gap-2 ${
                            reached
                              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                              : "border-border/40 bg-background/30 text-muted-foreground"
                          }`}
                        >
                          {reached ? (
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                          ) : (
                            <span className="w-2 h-2 rounded-full bg-zinc-600 shrink-0" />
                          )}
                          <span className="font-mono text-[11px]">
                            {STEP_LABELS[step]}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {isError && (
                    <div className="rounded-md border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-300 flex items-start gap-2">
                      <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <span>{dom.reason || "Domain verification failed."}</span>
                    </div>
                  )}

                  {probeErr && (
                    <div className="rounded-md border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-300">
                      Probe failed: {probeErr}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
