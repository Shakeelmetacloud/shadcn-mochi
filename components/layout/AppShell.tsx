"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Menu,
  MessageCircle,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  SquarePen,
  Users2
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/navigation/ThemeToggle";
import { NotificationsMenu } from "@/components/navigation/NotificationsMenu";
import { ProfileMenu } from "@/components/navigation/ProfileMenu";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/chats", label: "Chats", icon: MessageCircle },
  { href: "/friends", label: "Friends", icon: Users2 },
  { href: "/forums", label: "Forums", icon: SquarePen },
  { href: "/feeds", label: "Feeds", icon: Newspaper }
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const renderLink = (
    href: string,
    label: string,
    Icon: React.ComponentType<{ className?: string }>,
    collapsed = false
  ) => {
    const isActive = pathname?.startsWith(href);
    return (
      <Link
        key={href}
        href={href}
        className={cn(
          "group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all",
          isActive
            ? "bg-primary/10 text-primary shadow-md3"
            : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
          collapsed && "justify-center px-2"
        )}
      >
        <Icon className={cn("h-4 w-4", !collapsed && "group-hover:scale-105 transition-transform")} />
        {!collapsed ? label : null}
      </Link>
    );
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <aside
        className={cn(
          "hidden h-full shrink-0 flex-col border-r border-border bg-card/50 backdrop-blur lg:flex",
          sidebarCollapsed ? "w-[4.5rem]" : "w-64"
        )}
      >
        <div className="flex items-center justify-center px-4 py-5">
          <Link
            href="/overview"
            className="flex items-center gap-2 text-lg font-semibold"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              MO
            </span>
            {!sidebarCollapsed ? "Mochi-OS" : null}
          </Link>
        </div>
        <nav className={cn("flex flex-1 flex-col gap-1 px-2", sidebarCollapsed && "px-1")}>
          {navItems.map(({ href, label, icon: Icon }) => renderLink(href, label, Icon, sidebarCollapsed))}
        </nav>
        <footer
          className={cn(
            "mt-6 px-4 pb-6 text-xs text-muted-foreground transition-opacity",
            sidebarCollapsed && "text-center"
          )}
        >
          {sidebarCollapsed ? "v0.1.0" : "Mochi-OS v0.1.0"}
        </footer>
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex items-center justify-between border-b border-border bg-background/80 px-4 py-3 shadow-sm backdrop-blur">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="hidden rounded-xl lg:inline-flex"
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setSidebarCollapsed((prev) => !prev)}
            >
              {sidebarCollapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-xl lg:hidden"
              aria-label="Toggle navigation"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <NotificationsMenu />
            <ProfileMenu />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto bg-background px-4 py-6 scrollbar-thin">
          <div className="mx-auto w-full max-w-6xl space-y-6">{children}</div>
        </main>
      </div>

      {sidebarOpen ? (
        <div className="lg:hidden">
          <div
            className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
            aria-hidden
          />
          <aside className="fixed inset-y-0 left-0 z-40 w-64 border-r border-border bg-card p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <span className="text-lg font-semibold">Mochi-OS</span>
              <Button
                size="icon"
                variant="ghost"
                className="rounded-xl"
                aria-label="Close navigation"
                onClick={() => setSidebarOpen(false)}
              >
                <PanelLeftClose className="h-4 w-4" />
              </Button>
            </div>
            <nav className="flex flex-col gap-2">
              {navItems.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium hover:bg-accent"
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              ))}
            </nav>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
