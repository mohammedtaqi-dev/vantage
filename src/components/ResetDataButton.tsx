"use client";

import { useState } from "react";
import { AlertTriangle, X, Trash2 } from "lucide-react";
import { useToast } from "@/components/Toast";

export function ResetDataButton() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleReset() {
    if (confirm !== "RESET") return;
    setLoading(true);
    try {
      const res = await fetch("/api/reset", { method: "DELETE" });
      if (res.ok) {
        toast("All data cleared");
        setOpen(false);
        setConfirm("");
        window.location.reload();
      } else {
        toast("Failed to reset", "error");
      }
    } catch {
      toast("Failed to reset", "error");
    }
    setLoading(false);
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 w-full transition-all duration-200 group nav-glow hover:translate-x-0.5"
      >
        <div className="p-1.5 rounded-lg text-slate-400 dark:text-slate-500 group-hover:text-red-500 group-hover:bg-red-50 dark:group-hover:bg-red-500/10 transition-all duration-300 icon-hover">
          <Trash2 className="w-4 h-4" />
        </div>
        Reset All Data
      </button>

      {open && (
        <div onClick={() => { setOpen(false); setConfirm(""); }} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div onClick={(e) => e.stopPropagation()} className="card-glass rounded-2xl p-6 w-full max-w-md shadow-2xl animate-scale-in">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-red-100 dark:bg-red-900/30">
                  <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Reset All Data</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">This cannot be undone</p>
                </div>
              </div>
              <button onClick={() => { setOpen(false); setConfirm(""); }}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                This will permanently delete <strong>all</strong> accounts, transactions, budgets, goals, categories, and recurring schedules. Type <strong>RESET</strong> to confirm.
              </p>
              <input
                type="text"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Type RESET to confirm"
                className="w-full px-4 py-2.5 border border-red-300 dark:border-red-700 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all placeholder:text-slate-400"
              />
              <div className="flex gap-3">
                <button onClick={() => { setOpen(false); setConfirm(""); }}
                  className="flex-1 py-2.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 rounded-xl font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-all text-sm">
                  Cancel
                </button>
                <button onClick={handleReset} disabled={confirm !== "RESET" || loading}
                  className="flex-1 py-2.5 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-sm shadow-lg shadow-red-500/20">
                  {loading ? "Clearing..." : "Delete Everything"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
