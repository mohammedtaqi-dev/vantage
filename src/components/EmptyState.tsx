import Link from "next/link";
import type { ReactNode } from "react";

interface EmptyStateProps {
  icon: "transactions" | "accounts" | "budgets" | "goals" | "categories" | "recurring" | "net-worth" | "search";
  title: string;
  description: string;
  action?: { label: string; href?: string; onClick?: () => void };
}

function EmptyIcon({ type }: { type: EmptyStateProps["icon"] }) {
  const svgs: Record<string, ReactNode> = {
    transactions: (
      <svg viewBox="0 0 120 120" fill="none" className="w-full h-full">
        <rect x="20" y="25" width="80" height="70" rx="10" stroke="currentColor" strokeWidth="2" className="text-slate-300 dark:text-slate-600" />
        <path d="M35 50h50M35 65h30M35 80h20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-slate-200 dark:text-slate-700" />
        <circle cx="90" cy="30" r="12" fill="currentColor" className="text-blue-500/20" />
        <path d="M87 30h6M90 27v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-blue-500" />
      </svg>
    ),
    accounts: (
      <svg viewBox="0 0 120 120" fill="none" className="w-full h-full">
        <rect x="15" y="30" width="90" height="65" rx="8" stroke="currentColor" strokeWidth="2" className="text-slate-300 dark:text-slate-600" />
        <rect x="25" y="40" width="30" height="20" rx="4" stroke="currentColor" strokeWidth="2" className="text-slate-200 dark:text-slate-700" />
        <rect x="65" y="40" width="30" height="20" rx="4" stroke="currentColor" strokeWidth="2" className="text-slate-200 dark:text-slate-700" />
        <path d="M35 70h50" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-slate-200 dark:text-slate-700" />
        <path d="M35 78h30" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-slate-200 dark:text-slate-700" />
        <circle cx="60" cy="95" r="18" fill="currentColor" className="text-emerald-500/10" />
        <path d="M55 95h10M60 90v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-emerald-500" />
      </svg>
    ),
    budgets: (
      <svg viewBox="0 0 120 120" fill="none" className="w-full h-full">
        <circle cx="60" cy="55" r="35" stroke="currentColor" strokeWidth="2" className="text-slate-300 dark:text-slate-600" />
        <path d="M60 30v25l15 15" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="text-blue-500" />
        <rect x="30" y="80" width="60" height="8" rx="4" stroke="currentColor" strokeWidth="1.5" className="text-slate-200 dark:text-slate-700" />
        <rect x="30" y="80" width="20" height="8" rx="4" fill="currentColor" className="text-yellow-500/40" />
        <rect x="30" y="95" width="60" height="8" rx="4" stroke="currentColor" strokeWidth="1.5" className="text-slate-200 dark:text-slate-700" />
        <rect x="30" y="95" width="45" height="8" rx="4" fill="currentColor" className="text-emerald-500/40" />
      </svg>
    ),
    goals: (
      <svg viewBox="0 0 120 120" fill="none" className="w-full h-full">
        <circle cx="60" cy="55" r="32" stroke="currentColor" strokeWidth="2" className="text-slate-300 dark:text-slate-600" />
        <circle cx="60" cy="55" r="22" stroke="currentColor" strokeWidth="2" className="text-slate-200 dark:text-slate-700" />
        <circle cx="60" cy="55" r="12" stroke="currentColor" strokeWidth="2" className="text-slate-200 dark:text-slate-700" />
        <circle cx="60" cy="55" r="4" fill="currentColor" className="text-blue-500" />
        <path d="M60 55l20 -15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-blue-500/60" />
        <rect x="35" y="88" width="50" height="6" rx="3" stroke="currentColor" strokeWidth="1.5" className="text-slate-200 dark:text-slate-700" />
        <rect x="35" y="88" width="30" height="6" rx="3" fill="currentColor" className="text-blue-500/40" />
      </svg>
    ),
    categories: (
      <svg viewBox="0 0 120 120" fill="none" className="w-full h-full">
        <rect x="20" y="25" width="80" height="20" rx="6" stroke="currentColor" strokeWidth="2" className="text-slate-300 dark:text-slate-600" />
        <circle cx="32" cy="35" r="4" fill="currentColor" className="text-red-400" />
        <rect x="20" y="52" width="80" height="20" rx="6" stroke="currentColor" strokeWidth="2" className="text-slate-200 dark:text-slate-700" />
        <circle cx="32" cy="62" r="4" fill="currentColor" className="text-blue-400" />
        <rect x="20" y="79" width="80" height="20" rx="6" stroke="currentColor" strokeWidth="2" className="text-slate-200 dark:text-slate-700" />
        <circle cx="32" cy="89" r="4" fill="currentColor" className="text-emerald-400" />
      </svg>
    ),
    recurring: (
      <svg viewBox="0 0 120 120" fill="none" className="w-full h-full">
        <circle cx="60" cy="55" r="28" stroke="currentColor" strokeWidth="2" className="text-slate-300 dark:text-slate-600" />
        <path d="M60 40v15l10 10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="text-blue-500" />
        <path d="M70 85l-8-8M70 85l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-slate-300 dark:text-slate-500" />
        <path d="M38 50l-8-8M38 50l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-slate-300 dark:text-slate-500" />
        <path d="M55 28l-4-10M55 28l4-10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-slate-300 dark:text-slate-500" />
      </svg>
    ),
    "net-worth": (
      <svg viewBox="0 0 120 120" fill="none" className="w-full h-full">
        <path d="M20 90 L40 75 L55 80 L70 55 L85 60 L100 35" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500" />
        <path d="M20 90 L40 75 L55 80 L70 55 L85 60 L100 35" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500/15" />
        <circle cx="40" cy="75" r="4" fill="currentColor" className="text-blue-500" />
        <circle cx="70" cy="55" r="4" fill="currentColor" className="text-blue-500" />
        <circle cx="100" cy="35" r="4" fill="currentColor" className="text-blue-500" />
        <rect x="15" y="90" width="90" height="2" rx="1" stroke="currentColor" strokeWidth="1" className="text-slate-200 dark:text-slate-700" />
        <rect x="15" y="45" width="90" height="2" rx="1" stroke="currentColor" strokeWidth="1" className="text-slate-200/50 dark:text-slate-700/50" />
      </svg>
    ),
    search: (
      <svg viewBox="0 0 120 120" fill="none" className="w-full h-full">
        <circle cx="52" cy="52" r="22" stroke="currentColor" strokeWidth="2.5" className="text-slate-300 dark:text-slate-600" />
        <path d="M68 68l20 20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="text-slate-300 dark:text-slate-600" />
        <rect x="30" y="82" width="40" height="4" rx="2" stroke="currentColor" strokeWidth="1.5" className="text-slate-200 dark:text-slate-700" />
        <rect x="30" y="90" width="25" height="4" rx="2" stroke="currentColor" strokeWidth="1.5" className="text-slate-200 dark:text-slate-700" />
      </svg>
    ),
  };
  return svgs[type] || null;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 card-glass rounded-xl animate-fade-in">
      <div className="w-28 h-28 mb-5 opacity-70">{EmptyIcon({ type: icon })}</div>
      <p className="font-semibold text-slate-700 dark:text-slate-300 text-sm">{title}</p>
      <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5 max-w-xs text-center">{description}</p>
      {action && action.href && (
        <Link href={action.href}
          className="mt-5 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-xl font-medium text-sm hover:from-blue-600 hover:to-violet-700 shadow-lg shadow-violet-500/20 transition-all btn-press">
          {action.label}
        </Link>
      )}
      {action && action.onClick && (
        <button onClick={action.onClick}
          className="mt-5 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-xl font-medium text-sm hover:from-blue-600 hover:to-violet-700 shadow-lg shadow-violet-500/20 transition-all btn-press">
          {action.label}
        </button>
      )}
    </div>
  );
}
