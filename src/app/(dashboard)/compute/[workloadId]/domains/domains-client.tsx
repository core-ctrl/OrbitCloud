"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getErrorMessage, orbitApi } from "@/lib/orbit-api";
import { DomainAttachSection } from "@/components/domains/DomainAttachSection";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowLeft, Loader2 } from "lucide-react";

export default function WorkloadDomainsClient() {
  const params = useParams();
  const router = useRouter();
  const workloadId = String(params?.workloadId || "");

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["workload", workloadId],
    queryFn: ({ signal }) => orbitApi.workloads.get(workloadId, signal),
    enabled: Boolean(workloadId),
  });

  if (isLoading) {
    return (
      <div className="py-16 flex flex-col items-center gap-3 text-muted-foreground">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
        <span className="text-sm">Loading workload domains...</span>
      </div>
    );
  }

  if (isError || !data?.workload) {
    return (
      <div className="space-y-4 max-w-2xl mx-auto">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/compute")}
          className="gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Workloads
        </Button>
        <div className="p-4 rounded-lg border border-red-500/30 bg-red-500/10 text-red-300 text-sm flex items-center justify-between">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400" />
            {getErrorMessage(error)}
          </span>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.push(`/compute/${encodeURIComponent(workloadId)}`)}
        className="gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to {data.workload.name}
      </Button>

      <DomainAttachSection
        workloadId={data.workload.id}
        domains={data.workload.domains}
        onRefreshWorkload={refetch}
      />
    </div>
  );
}
