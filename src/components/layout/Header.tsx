"use client";

import { useUIStore } from "@/modules/core/store/ui";
import { Search, Bell, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header() {
  const toggleSidebar = useUIStore((state) => state.toggleSidebar);
  const toggleCommandPalette = useUIStore((state) => state.toggleCommandPalette);

  return (
    <header className="h-14 glass border-b border-border flex items-center justify-between px-4 sticky top-0 z-10 backdrop-blur-md bg-background/50">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="md:hidden" onClick={toggleSidebar}>
          <Menu className="w-5 h-5" />
        </Button>
        <div className="hidden md:flex text-sm text-muted-foreground items-center gap-2">
          <span>orbit</span>
          <span className="text-border">/</span>
          <span className="text-foreground font-medium">Default Project</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button 
          variant="outline" 
          className="hidden md:flex w-64 justify-start text-muted-foreground border-border/50 bg-background/30 hover:bg-background/80 hover:text-foreground relative"
          onClick={toggleCommandPalette}
        >
          <Search className="w-4 h-4 mr-2" />
          <span>Search resources...</span>
          <kbd className="pointer-events-none absolute right-1.5 top-1.5 hidden h-5 select-none items-center gap-1 rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
            <span className="text-xs">⌘</span>K
          </kbd>
        </Button>
        <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full" />
        </Button>
      </div>
    </header>
  );
}
