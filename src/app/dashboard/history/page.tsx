"use client";

import React, { useState } from "react";
import { useAuditLogs } from "@/hooks/useAuditLogs";
import { Skeleton } from "@/components/ui/skeleton";
import Pagination from "@/components/Pagination";
import Reveal from "@/components/Reveal";

const FILTERS = [
  { label: "All", value: "" },
  { label: "Client Payments", value: "client_payment" },
  { label: "Salaries", value: "salary" },
  { label: "Office Money", value: "office_transaction" },
  { label: "Clients", value: "client" },
];

const ACTION_COLORS: Record<string, string> = {
  added: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  paid: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  edited: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  undone: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  deleted: "bg-red-500/10 text-red-500 border-red-500/20",
};

const showValues = (values?: Record<string, unknown>) =>
  values
    ? Object.entries(values)
        .filter(([, v]) => v !== undefined && v !== null)
        .map(([k, v]) => `${k}: ${typeof v === "string" && /^\d{4}-\d{2}-\d{2}T/.test(v) ? new Date(v).toLocaleDateString() : String(v)}`)
        .join(", ")
    : "";

export default function HistoryPage() {
  const [page, setPage] = useState(1);
  const [entity, setEntity] = useState("");
  const { data, isLoading, isError } = useAuditLogs(page, entity);

  const logs = data?.data || [];

  return (
    <Reveal className="space-y-4 sm:space-y-6 p-3 sm:p-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold text-foreground tracking-tight">History</h1>
        <p className="text-xs text-muted-foreground">Who added, changed or deleted money records, and when.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => {
              setEntity(f.value);
              setPage(1);
            }}
            className={`text-xs px-3 py-1.5 rounded-full border cursor-pointer ${
              entity === f.value
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:bg-secondary"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : isError ? (
        <p className="text-sm text-muted-foreground">Failed to load history.</p>
      ) : logs.length === 0 ? (
        <p className="text-sm text-muted-foreground">No history yet. Changes made from now on will appear here.</p>
      ) : (
        <div className="bg-card border border-border rounded-xl divide-y divide-border">
          {logs.map((log: any) => (
            <div key={log._id} className="p-4 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-medium border ${
                    ACTION_COLORS[log.action] || "border-border text-muted-foreground"
                  }`}
                >
                  {log.action}
                </span>
                <span className="text-sm font-semibold text-foreground">{log.description}</span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                {new Date(log.createdAt).toLocaleString()} by {log.userName}
              </p>
              {log.before && (
                <p className="text-[11px] text-muted-foreground break-words">Before: {showValues(log.before)}</p>
              )}
              {log.after && (
                <p className="text-[11px] text-muted-foreground break-words">After: {showValues(log.after)}</p>
              )}
            </div>
          ))}
        </div>
      )}

      <Pagination
        currentPage={data?.currentPage || page}
        totalPages={data?.totalPages || 1}
        onPageChange={setPage}
      />
    </Reveal>
  );
}
