"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { RoutingFlow } from "./RoutingFlow";
import { StatusIndicator } from "./StatusIndicator";
import { Globe, ShieldCheck, ShieldAlert, Dns, Copy, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface DomainDetailDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  domain: any;
  workloadName?: string;
  workloadPort?: number;
}

export function DomainDetailDrawer({ open, onOpenChange, domain, workloadName, workloadPort }: DomainDetailDrawerProps) {
  const [copied, setCopied] = useState<string | null>(null);

  if (!domain) return null;

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto custom-scrollbar bg-background border-border/50">
        <SheetHeader className="pb-0">
          <SheetTitle className="flex items-center gap-2 text-lg">
            <Globe className="w-5 h-5 text-primary" />
            {domain.domain}
          </SheetTitle>
          <SheetDescription>Domain configuration and routing details</SheetDescription>
        </SheetHeader>

        <div className="space-y-6 px-4 pb-6">
          {/* General */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">General</h3>
            <div className="space-y-2">
              <DetailRow label="Domain" value={domain.domain} />
              <DetailRow label="Environment" value="Production" />
              <DetailRow label="Primary">
                {domain.is_primary ? (
                  <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary border-primary/20">Yes</Badge>
                ) : (
                  <span className="text-muted-foreground text-sm">No</span>
                )}
              </DetailRow>
              <DetailRow label="Created">
                <span className="text-sm text-muted-foreground">
                  {domain.created_at ? new Date(domain.created_at).toLocaleDateString() : "—"}
                </span>
              </DetailRow>
            </div>
          </section>

          <Separator className="bg-border/30" />

          {/* DNS */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">DNS Configuration</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-2">
                {domain.verified ? (
                  <StatusIndicator status="healthy" label="DNS Verified" />
                ) : (
                  <StatusIndicator status="pending" label="Pending Verification" />
                )}
              </div>
              <div className="bg-card/60 border border-border/30 rounded-lg p-3 space-y-2">
                <DNSRecord
                  type="CNAME"
                  name="@"
                  value="gateway.theorbit.in"
                  onCopy={(v) => copyToClipboard(v, "cname")}
                  copied={copied === "cname"}
                />
              </div>
            </div>
          </section>

          <Separator className="bg-border/30" />

          {/* SSL */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">SSL Certificate</h3>
            <div className="space-y-2">
              <DetailRow label="Provider">
                <span className="text-sm capitalize">{domain.ssl_provider || "mock"}</span>
              </DetailRow>
              <DetailRow label="Status">
                {domain.ssl_status === "active" ? (
                  <div className="flex items-center gap-1.5 text-emerald-400 text-sm">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Active
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-amber-400 text-sm">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span className="capitalize">{domain.ssl_status || "pending"}</span>
                  </div>
                )}
              </DetailRow>
              <DetailRow label="Expiry">
                <span className="text-sm text-muted-foreground">
                  {domain.certificate_expiry ? new Date(domain.certificate_expiry).toLocaleDateString() : "—"}
                </span>
              </DetailRow>
              <DetailRow label="Renewal">
                <span className="text-sm text-muted-foreground">Automatic</span>
              </DetailRow>
            </div>
          </section>

          <Separator className="bg-border/30" />

          {/* Routing */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Live Routing</h3>
            <RoutingFlow
              domain={domain.domain}
              port={workloadPort || "—"}
              workloadName={workloadName || "Workload"}
            />
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function DetailRow({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted-foreground">{label}</span>
      {children || <span className="text-sm font-medium text-foreground">{value}</span>}
    </div>
  );
}

function DNSRecord({
  type,
  name,
  value,
  onCopy,
  copied,
}: {
  type: string;
  name: string;
  value: string;
  onCopy: (value: string) => void;
  copied: boolean;
}) {
  return (
    <div className="grid grid-cols-[auto_1fr_auto] gap-x-3 gap-y-1 items-center text-sm">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Type</span>
      <span className="font-mono text-foreground">{type}</span>
      <div className="row-span-3 self-center">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground hover:text-foreground"
          onClick={() => onCopy(value)}
        >
          {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
        </Button>
      </div>
      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Name</span>
      <span className="font-mono text-foreground">{name}</span>
      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Value</span>
      <span className="font-mono text-foreground break-all">{value}</span>
    </div>
  );
}
