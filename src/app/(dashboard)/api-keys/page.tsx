"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchOrbit } from "@/modules/core/api/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, MoreHorizontal, Loader2, Key, Copy, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";

export default function APIKeysPage() {
  const { data: response, isLoading } = useQuery({
    queryKey: ["api-keys"],
    queryFn: () => fetchOrbit("/api-keys", { useLegacy: false }),
  });

  const keys = response?.data || [];

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: "API key copied successfully.",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">API Keys</h1>
          <p className="text-muted-foreground">Manage programmatic access tokens for Orbit Platform.</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all">
          <Plus className="w-4 h-4 mr-2" />
          Generate New Key
        </Button>
      </div>

      <Card className="glass border-border/50 shadow-sm">
        <div className="p-4 border-b border-border/50 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search keys by name or prefix..." 
              className="pl-9 bg-background/50 border-border/50 w-full md:max-w-sm focus-visible:ring-primary/50"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-secondary/20">
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead className="w-[300px]">Key Name</TableHead>
                <TableHead>Prefix</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-48 text-center text-muted-foreground">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Loading API keys...
                  </TableCell>
                </TableRow>
              ) : keys.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-48 text-center text-muted-foreground">
                    No API keys found. Generate one to authenticate programmatically.
                  </TableCell>
                </TableRow>
              ) : (
                keys.map((k: any) => (
                  <TableRow key={k.id} className="border-border/50 hover:bg-secondary/20 transition-colors">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Key className="w-4 h-4 text-primary" />
                        {k.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="bg-muted/50 text-muted-foreground px-2 py-1 rounded-md text-xs font-mono border border-border/50">
                        orb_{k.prefix}...
                      </code>
                    </TableCell>
                    <TableCell>
                      <Badge variant={k.isActive ? "default" : "secondary"} className={k.isActive ? "bg-green-500/10 text-green-500 hover:bg-green-500/20 border-green-500/20" : ""}>
                        {k.isActive ? "Active" : "Revoked"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(k.createdAt || Date.now()).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground" onClick={() => copyToClipboard(`orb_${k.prefix}`)}>
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive">
                          <Trash2 className="w-4 h-4" />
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
