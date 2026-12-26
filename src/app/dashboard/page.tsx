"use client";

import React from "react";
import Link from "next/link";
import { useTransactionSummary, useTransactions } from "@/hooks/useExpenses";
import { useClients } from "@/hooks/useClient";
import { useEmployees } from "@/hooks/useEmployees";
import { useOutstandingClients } from "@/hooks/useClientPayments";
import { useSalariesDue } from "@/hooks/useEmployeeSalary";
import { getDefaultDates } from "@/lib/utils";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  Hourglass,
  Plus,
  ChevronRight,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import InteractiveAreaChart from "@/components/InteractiveAreaChart";
import AnimatedNumber from "@/components/AnimatedNumber";
import Reveal from "@/components/Reveal";

const card = "rounded-xl border border-border bg-card";

export default function DashboardPage() {
  const defaultDates = getDefaultDates();

  const { data: summaryData, isLoading: isSummaryLoading } = useTransactionSummary({
    startDate: defaultDates.startDate,
    endDate: defaultDates.endDate,
  });

  const { data: transactionsData, isLoading: isTransactionsLoading } = useTransactions({
    startDate: defaultDates.startDate,
    endDate: defaultDates.endDate,
    page: 1,
  });

  const { data: clientsData, isLoading: isClientsLoading } = useClients(1, "", {});
  const { data: employeesData, isLoading: isEmployeesLoading } = useEmployees({}, true);
  const { data: owedData, isLoading: isOwedLoading } = useOutstandingClients();
  const { data: dueData, isLoading: isDueLoading } = useSalariesDue();

  const summary = summaryData?.summary || {
    totalIncoming: 0,
    totalOutgoing: 0,
    netBalance: 0,
  };

  const totalClients = clientsData?.totalCount || clientsData?.data?.length || 0;
  const totalEmployees = employeesData?.totalCount || employeesData?.data?.length || 0;
  const rawTransactions = transactionsData?.data || [];
  const owedClients = owedData?.data || [];
  const dueSalaries = dueData?.data || [];
  const expenseRatio =
    summary.totalIncoming > 0
      ? Math.round((summary.totalOutgoing / summary.totalIncoming) * 100)
      : 0;

  const kpis = [
    {
      label: "Net balance",
      value: summary.netBalance,
      icon: Wallet,
      chip: "bg-secondary text-foreground",
      valueClass: summary.netBalance < 0 ? "text-red-500" : "text-foreground",
      loading: isSummaryLoading,
      note: "Money in minus money out",
    },
    {
      label: "Money in",
      value: summary.totalIncoming,
      icon: ArrowDownLeft,
      chip: "bg-emerald-500/10 text-emerald-500",
      valueClass: "text-foreground",
      loading: isSummaryLoading,
      note: "Client payments and other income",
    },
    {
      label: "Money out",
      value: summary.totalOutgoing,
      icon: ArrowUpRight,
      chip: "bg-red-500/10 text-red-500",
      valueClass: "text-foreground",
      loading: isSummaryLoading,
      note: "Salaries and office expenses",
    },
    {
      label: "Waiting to be paid",
      value: owedData?.totalOwed || 0,
      icon: Hourglass,
      chip: "bg-amber-500/10 text-amber-500",
      valueClass: "text-foreground",
      loading: isOwedLoading,
      note: `${owedClients.length} client${owedClients.length === 1 ? "" : "s"} with a balance`,
    },
  ];

  return (
    <Reveal className="space-y-6 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Overview</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {new Date(defaultDates.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            {" – "}
            {new Date(defaultDates.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" className="h-9 gap-1.5 text-sm border-border cursor-pointer">
            <Link href="/dashboard/officeexpense">
              <Plus className="w-4 h-4" /> Add expense
            </Link>
          </Button>
          <Button asChild className="h-9 gap-1.5 text-sm cursor-pointer">
            <Link href="/dashboard/clientmanagement">
              <Plus className="w-4 h-4" /> Add client
            </Link>
          </Button>
        </div>
      </div>

      {/* Key figures */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className={`${card} p-5`}>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{kpi.label}</span>
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${kpi.chip}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                {kpi.loading ? (
                  <Skeleton className="h-8 w-36 rounded-md" />
                ) : (
                  <div className={`text-2xl font-semibold tracking-tight tabular-nums ${kpi.valueClass}`}>
                    <span className="text-sm font-normal text-muted-foreground mr-1.5">PKR</span>
                    <AnimatedNumber value={kpi.value} />
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">{kpi.note}</p>
            </div>
          );
        })}
      </div>

      {/* At a glance */}
      <div className={`${card} grid grid-cols-3 divide-x divide-border`}>
        {[
          { label: "Clients", value: totalClients, loading: isClientsLoading },
          { label: "Employees", value: totalEmployees, loading: isEmployeesLoading },
          { label: "Expense ratio", value: expenseRatio, suffix: "%", loading: isSummaryLoading },
        ].map((item) => (
          <div key={item.label} className="px-5 py-4">
            <p className="text-xs text-muted-foreground">{item.label}</p>
            {item.loading ? (
              <Skeleton className="h-6 w-12 rounded-md mt-1" />
            ) : (
              <p className="text-xl font-semibold tabular-nums mt-0.5">
                <AnimatedNumber value={item.value} suffix={item.suffix} />
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Needs attention */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className={card}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h3 className="text-sm font-semibold">Who owes me</h3>
            {!isOwedLoading && (
              <span className="text-sm font-semibold tabular-nums text-red-500">
                PKR {(owedData?.totalOwed || 0).toLocaleString("en-US")}
              </span>
            )}
          </div>
          {isOwedLoading ? (
            <div className="p-5">
              <Skeleton className="h-16 w-full rounded-lg" />
            </div>
          ) : owedClients.length === 0 ? (
            <p className="px-5 py-8 text-sm text-muted-foreground text-center">Everyone is paid up.</p>
          ) : (
            <div className="divide-y divide-border">
              {owedClients.map((c: { clientId: string; companyName: string; unpaidMonths: number; totalOwed: number }) => (
                <Link
                  key={c.clientId}
                  href={`/dashboard/clientmanagement/${c.clientId}`}
                  className="group flex items-center gap-3 px-5 py-3 hover:bg-secondary/50 transition-colors"
                >
                  <span className="w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center text-xs font-semibold shrink-0">
                    {c.companyName.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{c.companyName}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.unpaidMonths} unpaid month{c.unpaidMonths > 1 ? "s" : ""}
                    </p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums">
                    PKR {c.totalOwed.toLocaleString("en-US")}
                  </span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className={card}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h3 className="text-sm font-semibold">Salaries due</h3>
            {!isDueLoading && (
              <span className="text-sm font-semibold tabular-nums text-red-500">
                PKR {(dueData?.totalDue || 0).toLocaleString("en-US")}
              </span>
            )}
          </div>
          {isDueLoading ? (
            <div className="p-5">
              <Skeleton className="h-16 w-full rounded-lg" />
            </div>
          ) : dueSalaries.length === 0 ? (
            <p className="px-5 py-8 text-sm text-muted-foreground text-center">No salaries due.</p>
          ) : (
            <div className="divide-y divide-border">
              {dueSalaries.map((s: { _id: string; employeeId: string; name: string; amount: number; dueDate: string; status: string }) => (
                <Link
                  key={s._id}
                  href={`/dashboard/employeemanagement/${s.employeeId}`}
                  className="group flex items-center gap-3 px-5 py-3 hover:bg-secondary/50 transition-colors"
                >
                  <span className="w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center text-xs font-semibold shrink-0">
                    {s.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{s.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Due {new Date(s.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                      s.status === "overdue"
                        ? "bg-red-500/10 text-red-500"
                        : "bg-amber-500/10 text-amber-500"
                    }`}
                  >
                    {s.status === "overdue" ? "Overdue" : "Due soon"}
                  </span>
                  <span className="text-sm font-semibold tabular-nums">
                    PKR {s.amount.toLocaleString("en-US")}
                  </span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Cash flow chart */}
      {isTransactionsLoading ? (
        <Skeleton className="h-[360px] w-full rounded-xl" />
      ) : (
        <InteractiveAreaChart transactions={rawTransactions} />
      )}
    </Reveal>
  );
}
