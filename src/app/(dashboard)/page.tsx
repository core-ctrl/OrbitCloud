"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchOrbit } from "@/modules/core/api/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Activity, Server, Users, Database, Clock } from "lucide-react";

export default function OverviewPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => fetchOrbit("/admin/stats", { useLegacy: true }),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Overview</h1>
        <p className="text-muted-foreground">Monitor platform health and live metrics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          title="Active Projects" 
          value={isLoading ? "-" : stats?.data?.projects || 0} 
          icon={<Server className="w-4 h-4 text-primary" />} 
          trend="+2 from last week" 
        />
        <MetricCard 
          title="Total Users" 
          value={isLoading ? "-" : stats?.data?.users || 0} 
          icon={<Users className="w-4 h-4 text-blue-500" />} 
          trend="+5 new today" 
        />
        <MetricCard 
          title="Storage Used" 
          value={isLoading ? "-" : `${(stats?.data?.totalSize || 0) / (1024 * 1024)} MB`} 
          icon={<Database className="w-4 h-4 text-purple-500" />} 
          trend="Capacity at 14%" 
        />
        <MetricCard 
          title="Platform Uptime" 
          value="99.99%" 
          icon={<Activity className="w-4 h-4 text-green-500" />} 
          trend="All systems operational" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="glass-card lg:col-span-2">
          <CardHeader>
            <CardTitle>System Resource Usage</CardTitle>
            <CardDescription>CPU, Memory, and Network I/O over time</CardDescription>
          </CardHeader>
          <CardContent className="h-64 flex items-center justify-center border-t border-border/50 bg-muted/10">
            {/* Placeholder for Recharts / Chart.js */}
            <div className="text-muted-foreground text-sm flex items-center gap-2">
              <Activity className="w-4 h-4" /> Live Chart Data (Coming Soon)
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest audit logs from all projects</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-primary mt-1.5" />
                <div className="flex flex-col">
                  <span className="text-sm font-medium">User created a new workload</span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" /> 2 minutes ago
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, trend }: { title: string, value: string | number, icon: React.ReactNode, trend: string }) {
  return (
    <Card className="glass-card overflow-hidden relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-foreground">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">{trend}</p>
      </CardContent>
    </Card>
  );
}
