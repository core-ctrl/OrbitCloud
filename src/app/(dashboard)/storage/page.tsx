"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchOrbit } from "@/modules/core/api/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, MoreHorizontal, Loader2, Database, Upload, Download, Trash2, FileIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function StoragePage() {
  const { data: response, isLoading } = useQuery({
    queryKey: ["storage"],
    queryFn: () => fetchOrbit("/storage", { useLegacy: false }),
  });

  const files = response?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Storage</h1>
          <p className="text-muted-foreground">Manage objects, buckets, and persistent volumes.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="border-border/50 bg-background/30 hover:bg-background/80">
            <Plus className="w-4 h-4 mr-2" />
            Create Bucket
          </Button>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all">
            <Upload className="w-4 h-4 mr-2" />
            Upload File
          </Button>
        </div>
      </div>

      <Card className="glass border-border/50 shadow-sm">
        <div className="p-4 border-b border-border/50 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search files and objects..." 
              className="pl-9 bg-background/50 border-border/50 w-full md:max-w-sm focus-visible:ring-primary/50"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-secondary/20">
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead className="w-[300px]">File Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Uploaded</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-48 text-center text-muted-foreground">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Loading storage objects...
                  </TableCell>
                </TableRow>
              ) : files.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-48 text-center text-muted-foreground">
                    No files found in this bucket. Upload one to get started.
                  </TableCell>
                </TableRow>
              ) : (
                files.map((f: any) => (
                  <TableRow key={f.id || f.name} className="border-border/50 hover:bg-secondary/20 transition-colors">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <FileIcon className="w-4 h-4 text-blue-500" />
                        {f.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-border/50 bg-background/50">
                        {f.mimetype || "application/octet-stream"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {(f.size / 1024).toFixed(2)} KB
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(f.createdAt || Date.now()).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                          <Download className="w-4 h-4" />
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
