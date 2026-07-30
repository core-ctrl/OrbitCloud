"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchOrbit } from "@/modules/core/api/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Plus, Globe, CheckCircle2, AlertCircle, Trash2,
  Link as LinkIcon, ShieldCheck, ShieldAlert, RefreshCw,
  Star, ExternalLink, MoreHorizontal, ArrowLeft,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { StatusIndicator } from "@/components/domains/StatusIndicator";
import { DomainWizard } from "@/components/domains/DomainWizard";
import { DomainDetailDrawer } from "@/components/domains/DomainDetailDrawer";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function WorkloadDomainsPage() {
  const params = useParams();
  const router = useRouter();
  const workloadId = params.workloadId as string;
  const projectId = "default";
  const queryClient = useQueryClient();

  const [wizardOpen, setWizardOpen] = useState(false);
  const [drawerDomain, setDrawerDomain] = useState<any>(null);

  const { data: response, isLoading } = useQuery({
    queryKey: ["workload-domains", workloadId],
    queryFn: () => fetchOrbit(`/projects/${projectId}/workloads/${workloadId}/domains`, { useLegacy: false }),
  });

  const domains: any[] = response?.domains || [];
  const primaryDomain = domains.find((d: any) => d.is_primary);
  const orbitDomain = workloadId ? `${workloadId}.orbit.local` : null;

  const addMutation = useMutation({
    mutationFn: async (domain: string) => {
      const res = await fetchOrbit(`/projects/${projectId}/workloads/${workloadId}/domains`, {
        method: "POST",
        body: JSON.stringify({ domain }),
        useLegacy: false,
      });
      return res?.domain;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["workload-domains", workloadId] }),
  });

  const verifyMutation = useMutation({
    mutationFn: async (domainId: string) => {
      const res = await fetchOrbit(`/projects/${projectId}/workloads/${workloadId}/domains/${domainId}/verify`, {
        method: "POST",
        useLegacy: false,
      });
      return res?.domain;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["workload-domains", workloadId] }),
  });

  const removeMutation = useMutation({
    mutationFn: (domainId: string) =>
      fetchOrbit(`/projects/${projectId}/workloads/${workloadId}/domains/${domainId}`, {
        method: "DELETE",
        useLegacy: false,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["workload-domains", workloadId] }),
  });

  const primaryMutation = useMutation({
    mutationFn: (domainId: string) =>
      fetchOrbit(`/projects/${projectId}/workloads/${workloadId}/domains/${domainId}/primary`, {
        method: "POST",
        useLegacy: false,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["workload-domains", workloadId] }),
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Back nav */}
      <button
        onClick={() => router.push("/compute")}
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Compute
      </button>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <Globe className="w-8 h-8 text-primary" />
            Domains
          </h1>
          <p className="text-muted-foreground mt-1">Manage custom domains and routing for this workload.</p>
        </div>
        <Button
          className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all"
          onClick={() => setWizardOpen(true)}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Domain
        </Button>
      </div>

      {/* Primary Domain Card */}
      {primaryDomain && (
        <Card className="glass-card overflow-hidden relative group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <CardHeader className="flex flex-row items-start justify-between pb-2 space-y-0">
            <div>
              <CardDescription className="text-xs font-semibold uppercase tracking-wider mb-1">Primary Domain</CardDescription>
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                {primaryDomain.domain}
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              </CardTitle>
            </div>
            <div className="flex items-center gap-3">
              {primaryDomain.verified ? (
                <StatusIndicator status="healthy" label="Verified" />
              ) : (
                <StatusIndicator status="pending" label="Pending" />
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                {primaryDomain.ssl_status === "active" ? (
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                )}
                SSL {primaryDomain.ssl_status || "pending"}
              </span>
              <span>Provider: {primaryDomain.ssl_provider || "mock"}</span>
              {primaryDomain.certificate_expiry && (
                <span>Expires: {new Date(primaryDomain.certificate_expiry).toLocaleDateString()}</span>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Default Orbit Domain */}
      {orbitDomain && (
        <Card className="border-border/30 bg-card/20">
          <CardContent className="flex items-center justify-between py-3 px-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-md bg-muted/30 flex items-center justify-center">
                <Globe className="w-4 h-4 text-muted-foreground" />
              </div>
              <div>
                <div className="text-sm font-medium font-mono text-foreground">{orbitDomain}</div>
                <div className="text-[11px] text-muted-foreground">Default Orbit domain · Always available</div>
              </div>
            </div>
            <Badge variant="outline" className="text-[10px] border-border/40 text-muted-foreground">Internal</Badge>
          </CardContent>
        </Card>
      )}

      {/* Custom Domains Table */}
      <Card className="glass border-border/50 shadow-sm overflow-hidden">
        <CardHeader className="pb-0">
          <CardTitle className="text-base">Custom Domains</CardTitle>
          <CardDescription>{domains.length} domain{domains.length !== 1 ? "s" : ""} configured</CardDescription>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-secondary/10">
              <TableRow className="border-border/30 hover:bg-transparent">
                <TableHead className="w-[250px]">Domain</TableHead>
                <TableHead>Verification</TableHead>
                <TableHead>SSL</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead>Expiry</TableHead>
                <TableHead className="text-right w-[80px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2" />
                    Loading domains...
                  </TableCell>
                </TableRow>
              ) : domains.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <Globe className="w-8 h-8 opacity-30" />
                      <span>No custom domains. Click "Add Domain" to get started.</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                domains.map((domain: any) => (
                  <TableRow
                    key={domain.id}
                    className="border-border/20 hover:bg-secondary/10 transition-colors cursor-pointer"
                    onClick={() => setDrawerDomain(domain)}
                  >
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <LinkIcon className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="font-mono text-sm">{domain.domain}</span>
                        {domain.is_primary && (
                          <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {domain.verified ? (
                        <div className="flex items-center gap-1.5 text-emerald-400 text-sm">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Verified
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-amber-400 text-sm">
                          <AlertCircle className="w-3.5 h-3.5" />
                          Pending
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {domain.ssl_status === "active" ? (
                        <div className="flex items-center gap-1.5 text-emerald-400 text-sm">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Active
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
                          <ShieldAlert className="w-3.5 h-3.5" />
                          <span className="capitalize">{domain.ssl_status || "pending"}</span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground capitalize">
                      {domain.ssl_provider || "mock"}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {domain.certificate_expiry
                        ? new Date(domain.certificate_expiry).toLocaleDateString()
                        : "—"}
                    </TableCell>
                    <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-popover border-border/50">
                          {!domain.verified && (
                            <DropdownMenuItem onClick={() => verifyMutation.mutate(domain.id)}>
                              <RefreshCw className="w-3.5 h-3.5 mr-2" />
                              Verify DNS
                            </DropdownMenuItem>
                          )}
                          {!domain.is_primary && (
                            <DropdownMenuItem onClick={() => primaryMutation.mutate(domain.id)}>
                              <Star className="w-3.5 h-3.5 mr-2" />
                              Make Primary
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem onClick={() => setDrawerDomain(domain)}>
                            <ExternalLink className="w-3.5 h-3.5 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => removeMutation.mutate(domain.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-2" />
                            Remove
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Domain Wizard */}
      <DomainWizard
        open={wizardOpen}
        onOpenChange={setWizardOpen}
        onAdd={async (domain) => {
          const res = await addMutation.mutateAsync(domain);
          return res;
        }}
        onVerify={async (domainId) => {
          await verifyMutation.mutateAsync(domainId);
        }}
        onComplete={() => {
          queryClient.invalidateQueries({ queryKey: ["workload-domains", workloadId] });
        }}
      />

      {/* Domain Detail Drawer */}
      <DomainDetailDrawer
        open={!!drawerDomain}
        onOpenChange={(open) => { if (!open) setDrawerDomain(null); }}
        domain={drawerDomain}
        workloadName={workloadId}
      />
    </div>
  );
}
