"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import AppSidebar from "@/components/AppSidebar";
import { Menu, Bell, PanelLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProtectedRoute from "@/providers/ProtectedRoute";

const pageTitles: [string, string][] = [
  ["/dashboard/clientmanagement", "Clients"],
  ["/dashboard/employeemanagement", "Employees"],
  ["/dashboard/officeexpense", "Office Expenses"],
  ["/dashboard/reports", "Reports"],
  ["/dashboard/history", "History"],
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const pathname = usePathname();

  const title = pageTitles.find(([url]) => pathname.startsWith(url))?.[1] ?? "Dashboard";

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen w-full bg-background text-foreground">
        <AppSidebar
          isOpen={sidebarOpen}
          setIsOpen={setSidebarOpen}
          collapsed={desktopCollapsed}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/80 backdrop-blur px-4 sm:px-6">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSidebarOpen(true)}
                className="md:hidden p-2 rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <button
                onClick={() => setDesktopCollapsed(!desktopCollapsed)}
                className="hidden md:flex p-2 rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer transition-colors"
                title={desktopCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                <PanelLeft className="w-[18px] h-[18px]" />
              </button>

              <span className="mx-1 hidden md:block h-5 w-px bg-border" />
              <h1 className="text-sm sm:text-base font-semibold tracking-tight">{title}</h1>
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg"
              aria-label="Notifications"
            >
              <Bell className="w-[18px] h-[18px]" />
            </Button>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
