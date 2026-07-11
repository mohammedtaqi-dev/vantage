"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  Wallet,
  Target,
  Lightbulb,
  Menu,
  X,
  Landmark,
  Upload,
  TrendingUp,
  Tags,
  Repeat,
  Shield,
  BarChart3,
  Database,
} from "lucide-react";
import { ResetDataButton } from "@/components/ResetDataButton";
import { useTour } from "@/components/tour/useTour";
import { BookOpen } from "lucide-react";

const navItems = [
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

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { startTour, isCompleted, resetTour, showIntro } = useTour();

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed top-4 left-4 z-40 p-2.5 rounded-xl card-glass lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5 text-slate-700 dark:text-slate-200" />
      </button>

      {open && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden animate-fade-in"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        data-tour="sidebar"
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 sidebar-glass shadow-[2px_0_12px_-6px_rgba(0,0,0,0.08)] dark:shadow-[2px_0_12px_-6px_rgba(0,0,0,0.4)] flex flex-col transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-6 flex items-center justify-between border-b border-slate-200 dark:border-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 6 L12 20 L20 6" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-wide text-gradient">Vantage</h1>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium tracking-wider uppercase">Know Your Numbers</p>
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg lg:hidden transition-colors"
          >
            <X className="w-4 h-4 text-slate-500 dark:text-slate-400" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group nav-glow overflow-hidden ${
                  active
                    ? "bg-blue-50 dark:bg-blue-600/20 text-blue-700 dark:text-blue-400"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white hover:translate-x-0.5"
                }`}
              >
                <span className={`absolute inset-0 rounded-xl transition-opacity duration-200 ${
                  active ? "" : "opacity-0 group-hover:opacity-100 bg-gradient-to-r from-violet-600/5 to-transparent"
                }`} />
                {active && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-blue-500 animate-scale-in shadow-md shadow-violet-500/50" />
                )}
                <div className={`p-1.5 rounded-lg transition-all duration-300 icon-hover ${
                  active ? "bg-blue-600 text-white" : "text-slate-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-white"
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 dark:border-slate-800/50 space-y-1">
          <button
            data-tour="tutorial-button"
            onClick={() => {
              if (isCompleted) resetTour();
              startTour();
              setOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              !isCompleted
                ? "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 shadow-[0_0_12px_-2px_rgba(59,130,246,0.4)] animate-pulse-soft"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <div className={`p-1.5 rounded-lg ${!isCompleted ? "text-blue-500" : "text-slate-400 dark:text-slate-500"}`}>
              <BookOpen className="w-4 h-4" />
            </div>
            {isCompleted ? "Retake Tutorial" : "Take Tutorial"}
          </button>
          <ResetDataButton />
        </div>
      </aside>
    </>
  );
}
