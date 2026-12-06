"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/authStore";
import { useUIStore } from "@/modules/core/store/ui";
import { orbitApi } from "@/lib/orbit-api";
import {
  LayoutDashboard,
  Server,
  Network,
  Globe,
  LogOut,
  ShieldCheck,
} from "lucide-react";

const navItems = [
  { name: "Overview", href: "/", icon: LayoutDashboard },
  { name: "Workloads", href: "/compute", icon: Server },
  { name: "Cloudflare & Tunnel", href: "/networking", icon: Network },
  { name: "Domains", href: "/domains", icon: Globe },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, clearSession } = useAuthStore();
  const router = useRouter();
  const isSidebarOpen = useUIStore((state) => state.sidebarOpen);
  const toggleSidebar = useUIStore((state) => state.toggleSidebar);

  const handleLogout = async () => {
    try {
      await orbitApi.auth.logout();
    } catch {
      // Clear local memory state regardless of logout response
    } finally {
      clearSession();
      router.replace("/login");
    }
  };

  const displayName = user?.username || "Admin";

  return (
    <>
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-30 md:hidden"
          onClick={toggleSidebar}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          "w-64 h-screen glass border-r border-border flex flex-col flex-shrink-0 z-40 transition-transform duration-200 ease-in-out",
          "fixed inset-y-0 left-0 md:static",
          isSidebarOpen
            ? "translate-x-0"
            : "-translate-x-full md:translate-x-0"
        )}
      >
        <div className="h-14 flex items-center px-6 border-b border-border/50">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-primary to-accent" />
            <span className="font-semibold tracking-wide text-foreground">
              Orbit Cloud
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-3 custom-scrollbar space-y-1">
          <div className="px-3 text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
            Control Plane
          </div>

          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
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
                <item.icon
                  className={cn(
                    "w-4 h-4",
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground group-hover:text-foreground"
                  )}
                />
                {item.name}
              </Link>
            );
          })}
        </div>

        <div className="p-4 border-t border-border/50">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3 px-3 py-2 rounded-md">
              <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold text-xs shrink-0">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-medium truncate">
                  {displayName}
                </span>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  Local Admin
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-1.5 text-xs text-muted-foreground hover:text-destructive transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
