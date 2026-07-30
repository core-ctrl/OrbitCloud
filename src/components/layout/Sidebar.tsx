"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Server,
  FolderOpen,
  Key,
  Database,
  Lock,
  Activity,
  Network,
  Clock,
  Shield,
  Settings,
  Globe,
} from "lucide-react";

const navItems = [
  { name: "Overview", href: "/", icon: LayoutDashboard },
  { name: "Projects", href: "/projects", icon: FolderOpen },
  { name: "Compute", href: "/compute", icon: Server },
  { name: "Domains", href: "/compute", icon: Globe },
  { name: "API Keys", href: "/api-keys", icon: Key },
  { name: "Storage", href: "/storage", icon: Database },
  { name: "Secrets", href: "/secrets", icon: Lock },
  { name: "Network", href: "/networking", icon: Network },
  { name: "Scheduler", href: "/scheduler", icon: Clock },
  { name: "Monitoring", href: "/monitoring", icon: Activity },
  { name: "Security", href: "/security", icon: Shield },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 h-screen glass border-r border-border flex flex-col flex-shrink-0 z-20">
      <div className="h-14 flex items-center px-6 border-b border-border/50">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-primary to-accent animate-pulse" />
          <span className="font-semibold tracking-wide text-foreground">Orbit Platform</span>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto py-6 px-3 custom-scrollbar space-y-1">
        <div className="px-3 text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 mt-4 first:mt-0">
          Core Services
        </div>
        
        {navItems.slice(0, 7).map((item) => {
          const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all group",
                isActive 
                  ? "bg-primary/10 text-primary" 
                  : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
              )}
            >
              <item.icon className={cn("w-4 h-4", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
              {item.name}
            </Link>
          );
        })}

        <div className="px-3 text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 mt-8">
          Platform
        </div>

        {navItems.slice(7).map((item) => {
          const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all group",
                isActive 
                  ? "bg-primary/10 text-primary" 
                  : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
              )}
            >
              <item.icon className={cn("w-4 h-4", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
              {item.name}
            </Link>
          );
        })}
      </div>
      
      <div className="p-4 border-t border-border/50">
        <div className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-secondary/50 transition-colors cursor-pointer">
          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-xs">
            AD
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium">Admin User</span>
            <span className="text-xs text-muted-foreground">admin@orbit.local</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
