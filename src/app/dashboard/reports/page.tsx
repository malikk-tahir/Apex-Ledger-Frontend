"use client";

import React, { useState } from "react";
import { useMonthlyReport } from "@/hooks/useReports";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { FileSpreadsheet, FileText } from "lucide-react";
import { toast } from "sonner";
import Reveal from "@/components/Reveal";

type Row = [string, number];

const pkr = (n: number) => `PKR ${n.toLocaleString()}`;
const labelOf = (text: string) => text.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

export default function ReportsPage() {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const { data, isLoading, isError } = useMonthlyReport(month);

  const summary = data?.summary;

  // Rows for each section, shared by the screen, Excel and PDF
  const sections: { title: string; rows: Row[] }[] = data
    ? [
        { title: "Client Payments Received", rows: data.clientIncome.map((r: any) => [r.client, r.amount]) },
        { title: "Other Money In", rows: data.officeIn.map((r: any) => [r.purpose, r.amount]) },
        { title: "Salaries Paid", rows: data.salaries.map((r: any) => [`${r.employee} (${r.salaryMonth})`, r.amount]) },
        { title: "Office Expenses", rows: data.officeOut.map((r: any) => [r.purpose, r.amount]) },
        { title: "Client Extras (Influencer / Fuel)", rows: data.clientExtras.map((r: any) => [`${r.client} - ${labelOf(r.category)}`, r.amount]) },
      ]
    : [];

  const summaryRows: Row[] = summary
    ? [
        ["Total In", summary.totalIn],
        ["Total Out", summary.totalOut],
        ["Profit", summary.profit],
        ["Client Extras (not in profit)", summary.clientExtras],
      ]
    : [];

  const downloadFile = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadExcel = async () => {
    try {
      const ExcelJS = (await import("exceljs")).default;
      const workbook = new ExcelJS.Workbook();

      const summarySheet = workbook.addWorksheet("Summary");
      summarySheet.addRow([`Monthly Report ${month}`]).font = { bold: true, size: 14 };
      summaryRows.forEach((r) => summarySheet.addRow(r));
      summarySheet.columns = [{ width: 36 }, { width: 18 }];

      sections.forEach((section) => {
        const sheet = workbook.addWorksheet(section.title.slice(0, 31));
        sheet.addRow(["Item", "Amount (PKR)"]).font = { bold: true };
        section.rows.forEach((r) => sheet.addRow(r));
        sheet.columns = [{ width: 40 }, { width: 18 }];
      });

      const buffer = await workbook.xlsx.writeBuffer();
      downloadFile(new Blob([buffer]), `report-${month}.xlsx`);
    } catch {
      toast.error("Failed to create Excel file");
    }
  };

  const downloadPdf = async () => {
    try {
      const { jsPDF } = await import("jspdf");
      const autoTable = (await import("jspdf-autotable")).default;
      const doc = new jsPDF();

      doc.setFontSize(16);
      doc.text(`Apex Marketing - Monthly Report ${month}`, 14, 16);
      autoTable(doc, {
        startY: 22,
        head: [["Summary", "Amount (PKR)"]],
        body: summaryRows.map(([label, amount]) => [label, amount.toLocaleString()]),
      });

      sections.forEach((section) => {
        if (section.rows.length === 0) return;
        autoTable(doc, {
          startY: (doc as any).lastAutoTable.finalY + 8,
          head: [[section.title, "Amount (PKR)"]],
          body: section.rows.map(([label, amount]) => [label, amount.toLocaleString()]),
        });
      });

      doc.save(`report-${month}.pdf`);
    } catch {
      toast.error("Failed to create PDF file");
    }
  };

  return (
    <Reveal className="space-y-4 sm:space-y-6 p-3 sm:p-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-foreground tracking-tight">Monthly Report</h1>
          <p className="text-xs text-muted-foreground">Money in, money out and profit for one month.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="month"
            value={month}
            onChange={(e) => e.target.value && setMonth(e.target.value)}
            className="h-10 w-44 rounded-xl"
          />
          <Button onClick={downloadExcel} disabled={!data} variant="outline" className="gap-2 h-10 cursor-pointer">
            <FileSpreadsheet className="w-4 h-4" /> Download Excel
          </Button>
          <Button onClick={downloadPdf} disabled={!data} variant="outline" className="gap-2 h-10 cursor-pointer">
            <FileText className="w-4 h-4" /> Download PDF
          </Button>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : isError || !summary ? (
        <p className="text-sm text-muted-foreground">Failed to load the report.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-card border border-border rounded-xl p-4">
              <span className="text-xs font-medium text-muted-foreground">Total In</span>
              <div className="text-xl font-semibold text-emerald-500">{pkr(summary.totalIn)}</div>
            </div>
            <div className="bg-card border border-border rounded-xl p-4">
              <span className="text-xs font-medium text-muted-foreground">Total Out</span>
              <div className="text-xl font-semibold text-foreground">{pkr(summary.totalOut)}</div>
            </div>
            <div className="bg-card border border-border rounded-xl p-4">
              <span className="text-xs font-medium text-muted-foreground">Profit</span>
              <div className={`text-xl font-semibold ${summary.profit < 0 ? "text-red-500" : "text-foreground"}`}>
                {pkr(summary.profit)}
              </div>
            </div>
          </div>

          {sections.map((section) => (
            <div key={section.title} className="bg-card border border-border rounded-xl p-4 space-y-2">
              <h2 className="text-sm font-bold text-foreground">{section.title}</h2>
              {section.rows.length === 0 ? (
                <p className="text-xs text-muted-foreground">Nothing recorded this month.</p>
              ) : (
                <div className="divide-y divide-border">
                  {section.rows.map(([label, amount], i) => (
                    <div key={i} className="flex justify-between py-2 text-sm">
                      <span>{label}</span>
                      <span className="font-semibold">{pkr(amount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </>
      )}
    </Reveal>
  );
}
