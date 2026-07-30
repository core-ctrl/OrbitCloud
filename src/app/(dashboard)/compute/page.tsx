"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchOrbit } from "@/modules/core/api/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, MoreHorizontal, Loader2, Play, Square, Terminal, Cpu, MemoryStick, Globe } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function ComputePage() {
  const { data: response, isLoading } = useQuery({
    queryKey: ["workloads"],
    queryFn: () => fetchOrbit("/compute/workloads", { useLegacy: false }),
  });

  const workloads = response?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Compute Engine</h1>
          <p className="text-muted-foreground">Manage deployments, containers, and serverless functions.</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all">
          <Plus className="w-4 h-4 mr-2" />
          Deploy Workload
        </Button>
      </div>

      <Card className="glass border-border/50 shadow-sm">
        <div className="p-4 border-b border-border/50 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search workloads..." 
              className="pl-9 bg-background/50 border-border/50 w-full md:max-w-sm focus-visible:ring-primary/50"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="border-border/50 bg-background/30 hover:bg-background/80">
              Filter by Project
            </Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-secondary/20">
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead className="w-[300px]">Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Resources</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-48 text-center text-muted-foreground">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Loading compute workloads...
                  </TableCell>
                </TableRow>
              ) : workloads.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-48 text-center text-muted-foreground">
                    No compute workloads found. Deploy one to get started.
                  </TableCell>
                </TableRow>
              ) : (
                workloads.map((w: any) => (
                  <TableRow key={w.id} className="border-border/50 hover:bg-secondary/20 transition-colors">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Terminal className="w-4 h-4 text-primary" />
                        {w.name}
                      </div>
                      <div className="text-xs text-muted-foreground ml-6 mt-1 font-mono">
                        {w.image}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={w.status === "running" ? "default" : "secondary"} className={w.status === "running" ? "bg-green-500/10 text-green-500 hover:bg-green-500/20 border-green-500/20" : ""}>
                        {w.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-border/50 bg-background/50">
                        {w.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Cpu className="w-3 h-3" /> {w.env?.cpu || "1"} vCPU</span>
                        <span className="flex items-center gap-1"><MemoryStick className="w-3 h-3" /> {w.env?.memory || "512MB"}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(w.createdAt || Date.now()).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-xs border border-border/50 bg-background/50 hover:bg-secondary/50"
                          onClick={() => window.location.href = `/compute/${w.id}/domains`}
                        >
                          <Globe className="w-3 h-3 mr-1" />
                          Domains
                        </Button>
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-green-500">
                          <Play className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive">
                          <Square className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
