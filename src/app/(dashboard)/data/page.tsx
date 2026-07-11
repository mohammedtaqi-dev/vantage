"use client";

import { useState } from "react";
import { Download, Upload, Shield, CheckCircle, AlertCircle } from "lucide-react";
import { useToast } from "@/components/Toast";

export default function DataPage() {
  const { toast } = useToast();
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useState<HTMLInputElement | null>(null);

  async function handleExport() {
    setExporting(true);
    try {
      const res = await fetch("/api/data");
      const json = await res.json();
      const blob = new Blob([JSON.stringify(json, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `vantage-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast("Data exported successfully");
    } catch {
      toast("Export failed", "error");
    }
    setExporting(false);
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!confirm("This will REPLACE all existing data. Are you sure?")) return;

    setImporting(true);
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const res = await fetch("/api/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(json),
      });
      if (res.ok) {
        toast("Data imported successfully. Refresh the page.");
      } else {
        toast("Import failed", "error");
      }
    } catch {
      toast("Invalid backup file", "error");
    }
    setImporting(false);
    e.target.value = "";
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="animate-fade-in">
        <h1 className="text-xl sm:text-2xl font-bold text-gradient">Data Management</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Export or restore your financial data</p>
      </div>

      <div className="card-glass rounded-xl p-6 animate-slide-up">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 shadow-md">
            <Download className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">Export Data</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Download all your data as a JSON backup file</p>
          </div>
        </div>
        <button onClick={handleExport} disabled={exporting}
          className="w-full py-3 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-violet-700 shadow-lg shadow-violet-500/20 transition-all btn-press disabled:opacity-50 flex items-center justify-center gap-2">
          <Download className="w-4 h-4" />
          {exporting ? "Exporting..." : "Export Backup"}
        </button>
      </div>

      <div className="card-glass rounded-xl p-6 animate-slide-up">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 shadow-md">
            <Upload className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">Import Data</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Restore from a previously exported backup file</p>
          </div>
        </div>
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 mb-4 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-amber-700 dark:text-amber-300">Importing will replace ALL existing data. This cannot be undone.</p>
        </div>
        <label className={`w-full py-3 rounded-xl font-medium transition-all btn-press flex items-center justify-center gap-2 cursor-pointer ${
          importing
            ? "bg-slate-300 dark:bg-slate-600 text-slate-500"
            : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm"
        }`}>
          <Upload className="w-4 h-4" />
          {importing ? "Importing..." : "Choose Backup File"}
          <input type="file" accept=".json" onChange={handleImport} disabled={importing} className="hidden" />
        </label>
      </div>

      <div className="card-glass rounded-xl p-6 animate-slide-up">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-md">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">Data Integrity</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Your data is stored locally in a SQLite database</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
          <CheckCircle className="w-4 h-4" />
          <span>All data is private and stored locally — no cloud servers involved</span>
        </div>
      </div>
    </div>
  );
}
