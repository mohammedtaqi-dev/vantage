"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTour } from "@/components/tour/useTour";
import { BookOpen } from "lucide-react";

interface ChecklistItem {
  label: string;
  href: string;
  key: string;
}

const ITEMS: ChecklistItem[] = [
  { label: "Add your first account", href: "/accounts", key: "account" },
  { label: "Record a transaction", href: "/transactions", key: "transaction" },
  { label: "Set a monthly budget", href: "/budgets", key: "budget" },
  { label: "Create a savings goal", href: "/goals", key: "goal" },
  { label: "View your insights", href: "/insights", key: "insight" },
];

export function WelcomeChecklist() {
  const { startTour, isCompleted, resetTour, showIntro } = useTour();
  const [done, setDone] = useState<Set<string>>(() => {
    if (typeof window === "undefined") return new Set();
    try {
      return new Set(JSON.parse(localStorage.getItem("vantage_checklist") || "[]"));
    } catch { return new Set(); }
  });

  const toggle = (key: string) => {
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      localStorage.setItem("vantage_checklist", JSON.stringify([...next]));
      return next;
    });
  };

  const pct = Math.round((done.size / ITEMS.length) * 100);
  const allDone = done.size === ITEMS.length;

  if (allDone) {
    return (
      <div className="card-glass rounded-xl p-4 animate-fade-in flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 12 12">
              <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">You&apos;re ready!</p>
        </div>
        <button
          onClick={() => {
            setDone(new Set());
            localStorage.removeItem("vantage_checklist");
          }}
          className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
        >
          Reset
        </button>
      </div>
    );
  }

  return (
    <div className="card-glass rounded-xl p-5 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <p className="font-semibold text-slate-700 dark:text-slate-300 text-sm">🚀 Let&apos;s get started</p>
        <span className="text-xs text-slate-400 dark:text-slate-500">{done.size}/{ITEMS.length}</span>
      </div>
      <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full mb-4 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <ul className="space-y-2.5">
        {ITEMS.map((item) => {
          const checked = done.has(item.key);
          return (
            <li key={item.key}>
              <Link
                href={item.href}
                onClick={() => toggle(item.key)}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs transition-all hover:bg-slate-100 dark:hover:bg-slate-700/50 group ${
                  checked
                    ? "text-slate-400 dark:text-slate-500 line-through"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                    checked
                      ? "bg-emerald-500 border-emerald-500"
                      : "border-slate-300 dark:border-slate-600 group-hover:border-blue-400"
                  }`}
                >
                  {checked && (
                    <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 12 12">
                      <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
      <button
        onClick={() => {
          if (isCompleted) resetTour();
          showIntro();
        }}
        className="w-full mt-3 flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all"
      >
        <BookOpen className="w-4 h-4" />
        {isCompleted ? "Retake the tutorial" : "Take the interactive tutorial"}
      </button>
    </div>
  );
}
