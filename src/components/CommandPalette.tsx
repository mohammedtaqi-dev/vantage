"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  Wallet,
  Target,
  Lightbulb,
  TrendingUp,
  Repeat,
  BarChart3,
  Shield,
  Tags,
  Upload,
  Landmark,
  Search,
  Plus,
  Database,
} from "lucide-react";

const pages = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/accounts", label: "Accounts", icon: Landmark },
  { href: "/budgets", label: "Budgets", icon: PiggyBank },
  { href: "/envelopes", label: "Envelopes", icon: Wallet },
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/insights", label: "Insights", icon: Lightbulb },
  { href: "/net-worth", label: "Net Worth", icon: TrendingUp },
  { href: "/recurring", label: "Recurring", icon: Repeat },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/rules", label: "Rules", icon: Shield },
  { href: "/categories", label: "Categories", icon: Tags },
  { href: "/import", label: "Import CSV", icon: Upload },
  { href: "/data", label: "Data", icon: Database },
];

const quickActions = [
  { label: "Add Transaction", href: "/transactions?add=1", icon: Plus },
  { label: "Add Account", href: "/accounts?add=1", icon: Plus },
  { label: "Add Budget", href: "/budgets?add=1", icon: Plus },
];

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery("");
      setSelectedIndex(0);
    }
  }, [open]);

  const allItems = [
    ...pages.map((p) => ({ ...p, type: "page" as const })),
    ...quickActions.map((q) => ({ ...q, type: "action" as const })),
  ];

  const filtered = allItems.filter((item) => {
    if (!query) return true;
    const q = query.toLowerCase();
    return item.label.toLowerCase().includes(q) || (item.type === "page" && item.href.slice(1).includes(q));
  });

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleSelect = useCallback((item: typeof filtered[number]) => {
    onClose();
    router.push(item.href);
  }, [onClose, router]);

  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      }
      if (e.key === "Enter" && filtered[selectedIndex]) {
        e.preventDefault();
        handleSelect(filtered[selectedIndex]);
      }
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, filtered, selectedIndex, handleSelect, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-start justify-center pt-[15vh]">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg card-glass rounded-2xl shadow-2xl border border-slate-200/60 dark:border-slate-700/60 overflow-hidden animate-scale-in">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-700/50">
          <Search className="w-5 h-5 text-slate-400 dark:text-slate-500 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, transactions..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
          <kbd className="hidden sm:inline-flex text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400">ESC</kbd>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 && (
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-6">No results</p>
          )}
          {filtered.map((item, i) => {
            const Icon = item.icon;
            return (
              <button
                key={`${item.type}-${item.href}`}
                onClick={() => handleSelect(item)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-left transition-all ${
                  i === selectedIndex
                    ? "bg-blue-50 dark:bg-blue-600/20 text-blue-700 dark:text-blue-400"
                    : "text-slate-700 dark:text-slate-300 hover:bg-blue-100 dark:hover:bg-blue-600/30"
                }`}
              >
                <div className={`p-1.5 rounded-lg ${
                  i === selectedIndex ? "bg-blue-600 text-white" : "text-slate-400 dark:text-slate-500"
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{item.label}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{item.type === "page" ? item.href : "Quick action"}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
