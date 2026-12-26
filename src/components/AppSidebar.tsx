"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout as logoutAction } from "@/store/authSlice";
import api from "@/lib/api-client";
import { toast } from "sonner";
import ChangePassword from "@/components/ChangePassword";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Receipt,
  FileBarChart,
  History,
  LogOut,
  KeyRound,
  X,
} from "lucide-react";

const navGroups = [
  {
    label: "Overview",
    items: [{ title: "Dashboard", url: "/dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Manage",
    items: [
      { title: "Clients", url: "/dashboard/clientmanagement", icon: Users },
      { title: "Employees", url: "/dashboard/employeemanagement", icon: Briefcase },
      { title: "Office Expenses", url: "/dashboard/officeexpense", icon: Receipt },
    ],
  },
  {
    label: "Insights",
    items: [
      { title: "Reports", url: "/dashboard/reports", icon: FileBarChart },
      { title: "History", url: "/dashboard/history", icon: History },
    ],
  },
];

interface AppSidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  collapsed: boolean;
}

export default function AppSidebar({ isOpen, setIsOpen, collapsed }: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);

  const { userData } = useAppSelector((state) => state.auth);
  const showText = !collapsed || isOpen;

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      toast.success("Logged out successfully");
    } catch (error) {
      toast.error("Logged out locally");
    } finally {
      dispatch(logoutAction());
      router.push("/login");
    }
  };

  // The Dashboard link is active only on its own page; others also match their sub-pages
  const isActive = (url: string) =>
    url === "/dashboard" ? pathname === url : pathname === url || pathname.startsWith(`${url}/`);

  const initial = (userData?.name || "A").charAt(0).toUpperCase();

  return (
    <>
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border bg-card text-foreground transition-all duration-300 ease-in-out md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "md:w-[72px]" : "md:w-64"} w-64`}
      >
        <div className="flex h-16 items-center justify-between px-4 border-b border-border overflow-hidden">
          <Link href="/dashboard" className="flex items-center min-w-0">
            <div className={`relative h-10 flex items-center ${showText ? "w-32" : "w-10 mx-auto"}`}>
              <Image
                src="/logo.png"
                alt="Apex Marketing Agency"
                width={128}
                height={40}
                priority
                className={`h-full w-full ${showText ? "object-contain object-left" : "object-cover object-left"}`}
              />
            </div>
          </Link>

          <button
            onClick={() => setIsOpen(false)}
            className="md:hidden p-1.5 rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.label} className="space-y-1">
              {showText ? (
                <p className="px-3 pb-1 text-[11px] font-medium text-muted-foreground/70">
                  {group.label}
                </p>
              ) : (
                <div className="mx-3 border-t border-border first:hidden" />
              )}

              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.url);
                return (
                  <Link
                    key={item.title}
                    href={item.url}
                    onClick={() => setIsOpen(false)}
                    title={!showText ? item.title : undefined}
                    className={`relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                      active
                        ? "bg-secondary text-foreground font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                    } ${!showText ? "justify-center px-2" : ""}`}
                  >
                    {active && (
                      <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-accent" />
                    )}
                    <Icon className="w-[18px] h-[18px] shrink-0" />
                    {showText && <span className="truncate">{item.title}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-border">
          <div className={`flex items-center gap-2.5 rounded-lg p-2 ${!showText ? "justify-center" : ""}`}>
            <div className="w-8 h-8 rounded-full bg-secondary border border-border flex items-center justify-center text-xs font-semibold text-foreground shrink-0">
              {initial}
            </div>
            {showText && (
              <>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-sm font-medium text-foreground truncate">
                    {userData?.name || "Admin"}
                  </span>
                  <span className="text-xs text-muted-foreground truncate">
                    {userData?.email || ""}
                  </span>
                </div>
                <button
                  onClick={() => setIsPasswordOpen(true)}
                  title="Change password"
                  className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-md transition-colors shrink-0 cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" />
                </button>
                <button
                  onClick={handleLogout}
                  title="Log out"
                  className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-md transition-colors shrink-0 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </aside>

      <ChangePassword open={isPasswordOpen} onOpenChange={setIsPasswordOpen} />
    </>
  );
}
