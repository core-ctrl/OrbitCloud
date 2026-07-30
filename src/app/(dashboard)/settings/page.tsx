"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Settings, Save } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Settings</h1>
          <p className="text-muted-foreground">Manage global platform configurations and preferences.</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all">
          <Save className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-2">
          <div className="px-4 py-2 bg-secondary/50 rounded-lg text-sm font-medium text-foreground border border-border">
            General
          </div>
          <div className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-secondary/30 transition-colors cursor-pointer">
            Billing & Invoices
          </div>
          <div className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-secondary/30 transition-colors cursor-pointer">
            Notifications
          </div>
          <div className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-secondary/30 transition-colors cursor-pointer">
            Danger Zone
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card className="glass border-border/50">
            <CardHeader>
              <CardTitle>Platform Details</CardTitle>
              <CardDescription>Configure the primary details for your Orbit instance.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Organization Name</label>
                <Input defaultValue="Orbit Cloud Global" className="bg-background/50" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Support Email</label>
                <Input defaultValue="support@orbit.local" type="email" className="bg-background/50" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass border-border/50 border-red-500/20">
            <CardHeader>
              <CardTitle className="text-red-500">Danger Zone</CardTitle>
              <CardDescription>Destructive actions that cannot be undone.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-red-500/20 rounded-lg bg-red-500/5">
                <div>
                  <h4 className="font-medium text-foreground">Delete Instance</h4>
                  <p className="text-sm text-muted-foreground">Permanently remove this entire platform instance and all data.</p>
                </div>
                <Button variant="destructive">Delete Instance</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
