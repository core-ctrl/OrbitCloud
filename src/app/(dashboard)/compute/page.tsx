"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getErrorMessage,
  orbitApi,
  type Workload,
  type WorkloadStatus,
} from "@/lib/orbit-api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DeployWorkloadModal } from "@/components/compute/DeployWorkloadModal";
import {
  AlertCircle,
  ExternalLink,
  Loader2,
  Play,
  Plus,
  RefreshCw,
  RotateCw,
  Search,
  Square,
  Terminal,
  Trash2,
} from "lucide-react";

type ConfirmAction =
  | { type: "start" | "stop" | "restart" | "delete"; workload: Workload }
  | null;

function StatusBadge({ status }: { status: WorkloadStatus }) {
  const styles: Record<WorkloadStatus, string> = {
    RUNNING: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    BUILDING: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    STARTING: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    FAILED: "bg-red-500/15 text-red-400 border-red-500/30",
    STOPPED: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30",
  };
  return (
    <Badge variant="outline" className={`font-mono text-[11px] ${styles[status]}`}>
      {status}
    </Badge>
  );
}

export default function ComputePage() {
  const queryClient = useQueryClient();
  const [isDeployOpen, setIsDeployOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [confirmAction, setConfirmAction] = React.useState<ConfirmAction>(null);
  const [actionBanner, setActionBanner] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const {
    data,
    isLoading,
    isError,
    error,
    dataUpdatedAt,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["workloads"],
    queryFn: ({ signal }) => orbitApi.workloads.list(signal),
    refetchInterval: 5000,
  });

  const workloads = data?.workloads ?? [];
  const filtered = workloads.filter((w) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      w.name.toLowerCase().includes(q) ||
      w.slug.toLowerCase().includes(q) ||
      (w.stack || "").toLowerCase().includes(q)
    );
  });

  const lifecycleMutation = useMutation({
    mutationFn: async (action: NonNullable<ConfirmAction>) => {
      const id = action.workload.id;
      if (action.type === "start") return orbitApi.workloads.start(id);
      if (action.type === "stop") return orbitApi.workloads.stop(id);
      if (action.type === "restart") return orbitApi.workloads.restart(id);
      return orbitApi.workloads.delete(id);
    },
    onSuccess: (_res, action) => {
      setActionBanner({
        type: "success",
        text: `${action.type.toUpperCase()} completed for "${action.workload.name}".`,
      });
      setConfirmAction(null);
      queryClient.invalidateQueries({ queryKey: ["workloads"] });
    },
    onError: (err) => {
      setActionBanner({ type: "error", text: getErrorMessage(err) });
      setConfirmAction(null);
    },
  });

  const consequenceCopy: Record<
    NonNullable<ConfirmAction>["type"],
    { title: string; body: string; cta: string; destructive?: boolean }
  > = {
    start: {
      title: "Start workload container?",
      body: "This starts the container and probes its local port until it responds.",
      cta: "Start Workload",
    },
    stop: {
      title: "Stop workload container?",
      body: "Stopping terminates the running container immediately. Local and public domain traffic will return errors until started again.",
      cta: "Stop Workload",
      destructive: true,
    },
    restart: {
      title: "Restart workload container?",
      body: "Restarting briefly interrupts active connections while the container recreates and re-probes.",
      cta: "Restart Workload",
    },
    delete: {
      title: "Permanently delete workload?",
      body: "This removes the container, build artifacts, encrypted env vars, and attached domain routes for this workload. This cannot be undone.",
      cta: "Delete Permanently",
      destructive: true,
    },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Workloads
          </h1>
          <p className="text-sm text-muted-foreground">
            Real container status, local port probes, and attached domains.
            {dataUpdatedAt > 0 && (
              <span className="ml-2 font-mono text-xs">
                Last updated: {new Date(dataUpdatedAt).toLocaleTimeString()}
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="gap-1.5"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
          <Button onClick={() => setIsDeployOpen(true)} className="gap-1.5">
            <Plus className="w-4 h-4" />
            Deploy Workload
          </Button>
        </div>
      </div>

      {actionBanner && (
        <div
          className={`p-3 rounded-lg border text-sm flex items-center justify-between gap-2 ${
            actionBanner.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
              : "bg-red-500/10 border-red-500/30 text-red-300"
          }`}
        >
          <span>{actionBanner.text}</span>
          <button
            type="button"
            onClick={() => setActionBanner(null)}
            className="text-xs underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {isError && (
        <div className="p-4 rounded-lg border border-red-500/30 bg-red-500/10 text-red-300 text-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{getErrorMessage(error)}</span>
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      )}

      <Card className="glass border-border/50">
        <div className="p-4 border-b border-border/50 flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Filter workloads by name, slug, stack..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-background/50"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Workload</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Stack</TableHead>
                <TableHead>Local Probe</TableHead>
                <TableHead>Domains</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      Loading workloads...
                    </span>
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-32 text-center text-sm text-muted-foreground"
                  >
                    {workloads.length === 0
                      ? 'No workloads deployed yet. Click "Deploy Workload" to start.'
                      : `No workloads match "${search}".`}
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((w) => {
                  const localOk = Boolean(w.localProbe?.ok && w.localUrl);
                  return (
                    <TableRow key={w.id}>
                      <TableCell>
                        <Link
                          href={`/compute/${encodeURIComponent(w.id)}`}
                          className="font-semibold text-foreground hover:text-primary transition-colors"
                        >
                          {w.name}
                        </Link>
                        <div className="text-xs font-mono text-muted-foreground">
                          {w.source.type === "git"
                            ? `${w.source.gitUrl || ""} (${w.source.branch || "main"})`
                            : `upload (${w.source.fileCount ?? 0} files)`}
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={w.status} />
                        {w.statusReason && (
                          <div className="text-xs text-muted-foreground mt-1 max-w-[220px] truncate">
                            {w.statusReason}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {w.stack || "—"}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {w.localUrl ? (
                          <div className="flex items-center gap-2">
                            <span>{w.localUrl}</span>
                            {localOk ? (
                              <a
                                href={w.localUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-emerald-400 hover:underline inline-flex items-center gap-1"
                              >
                                Open <ExternalLink className="w-3 h-3" />
                              </a>
                            ) : (
                              <span className="text-amber-400">
                                ({w.localProbe?.httpStatus ?? "not ready"})
                              </span>
                            )}
                          </div>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                      <TableCell className="text-xs">
                        {w.domains.length === 0 ? (
                          <span className="text-muted-foreground">None</span>
                        ) : (
                          <div className="space-y-1">
                            {w.domains.map((d) => (
                              <div
                                key={d.id}
                                className="font-mono flex items-center gap-1.5"
                              >
                                <span>{d.hostname}</span>
                                <Badge variant="outline" className="text-[10px]">
                                  {d.state}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1">
                          <Link href={`/compute/${encodeURIComponent(w.id)}`}>
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Logs & Details"
                              aria-label={`Inspect ${w.name}`}
                            >
                              <Terminal className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={w.status === "RUNNING" || w.status === "BUILDING"}
                            onClick={() =>
                              setConfirmAction({ type: "start", workload: w })
                            }
                            aria-label={`Start ${w.name}`}
                          >
                            <Play className="w-4 h-4 text-emerald-400" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={w.status === "STOPPED"}
                            onClick={() =>
                              setConfirmAction({ type: "stop", workload: w })
                            }
                            aria-label={`Stop ${w.name}`}
                          >
                            <Square className="w-4 h-4 text-amber-400" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              setConfirmAction({ type: "restart", workload: w })
                            }
                            aria-label={`Restart ${w.name}`}
                          >
                            <RotateCw className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              setConfirmAction({ type: "delete", workload: w })
                            }
                            aria-label={`Delete ${w.name}`}
                          >
                            <Trash2 className="w-4 h-4 text-red-400" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      <DeployWorkloadModal
        open={isDeployOpen}
        onOpenChange={setIsDeployOpen}
      />

      <Dialog
        open={Boolean(confirmAction)}
        onOpenChange={(open) => {
          if (!open && !lifecycleMutation.isPending) setConfirmAction(null);
        }}
      >
        {confirmAction && (
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {consequenceCopy[confirmAction.type].title}
              </DialogTitle>
              <DialogDescription>
                Target:{" "}
                <span className="font-mono text-foreground">
                  {confirmAction.workload.name}
                </span>
                . {consequenceCopy[confirmAction.type].body}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                disabled={lifecycleMutation.isPending}
                onClick={() => setConfirmAction(null)}
              >
                Cancel
              </Button>
              <Button
                variant={
                  consequenceCopy[confirmAction.type].destructive
                    ? "destructive"
                    : "default"
                }
                disabled={lifecycleMutation.isPending}
                onClick={() => lifecycleMutation.mutate(confirmAction)}
              >
                {lifecycleMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Working...
                  </>
                ) : (
                  consequenceCopy[confirmAction.type].cta
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
