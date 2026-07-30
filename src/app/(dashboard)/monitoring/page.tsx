"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Activity, Bell } from "lucide-react";

export default function MonitoringPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Monitoring</h1>
          <p className="text-muted-foreground">Platform telemetry, logs, and alerting systems.</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all">
          <Bell className="w-4 h-4 mr-2" />
          Configure Alerts
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { title: "Global Error Rate", value: "0.01%", status: "Healthy" },
          { title: "Avg Latency", value: "45ms", status: "Nominal" },
          { title: "Active Incidents", value: "0", status: "Resolved" }
        ].map((metric, i) => (
          <Card key={i} className="glass-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{metric.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground mb-1">{metric.value}</div>
              <p className="text-xs text-green-500">{metric.status}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="glass border-border/50 shadow-sm">
        <CardHeader>
          <CardTitle>System Performance Dashboard</CardTitle>
          <CardDescription>Consolidated metrics from all regional clusters</CardDescription>
        </CardHeader>
        <CardContent className="h-96 flex flex-col items-center justify-center border-t border-border/50 bg-muted/10">
          <Activity className="w-12 h-12 text-muted-foreground/30 mb-4" />
          <div className="text-muted-foreground text-sm">Grafana Dashboards Integration Coming Soon</div>
          <p className="text-xs text-muted-foreground/70 mt-2 max-w-sm text-center">
            You will be able to visualize Prometheus metrics directly within this view using pre-configured templates.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
