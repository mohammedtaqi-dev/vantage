"use client";

import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from "recharts";
import { Download, ArrowUpRight, ArrowDownRight, TrendingUp, Calendar } from "lucide-react";
import { CardSkeleton } from "@/components/Skeleton";
import { EmptyState } from "@/components/EmptyState";
import { formatCurrency } from "@/lib/format";

const COLORS = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#14b8a6", "#f97316", "#6366f1", "#84cc16"];

interface ReportData {
  totalIncome: number;
  totalExpense: number;
  netSavings: number;
  transactionCount: number;
  categoryBreakdown: { name: string; value: number }[];
  monthlyTrend: { month: string; income: number; expense: number }[];
  recentTransactions: {
    id: string; amount: number; type: string; category: string;
    description: string; date: string; account: { name: string };
  }[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="card-glass p-3 rounded-xl shadow-xl">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} className="text-sm font-semibold" style={{ color: p.color }}>
            {p.name}: ${formatCurrency(p.value)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function ReportsPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState(() => {
    const d = new Date(); d.setFullYear(d.getFullYear() - 1);
    return d.toISOString().split("T")[0];
  });
  const [to, setTo] = useState(() => new Date().toISOString().split("T")[0]);

  async function load(dateFrom: string, dateTo: string) {
    setLoading(true);
    const res = await fetch(`/api/reports?from=${dateFrom}&to=${dateTo}`);
    const json = await res.json();
    setData(json);
    setLoading(false);
  }

  useEffect(() => { load(from, to); }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    load(from, to);
  }

  function formatMonth(month: string) {
    const d = new Date(month + "-01");
    return d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
  }

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-shimmer rounded-lg" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
        <div className="h-[350px] animate-shimmer rounded-xl" />
        <div className="h-[350px] animate-shimmer rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gradient">Reports</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Spending analysis and trends</p>
        </div>
      </div>

      <form data-tour="page-content" onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 items-end animate-slide-up stagger-1">
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1 uppercase tracking-wider">From</label>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)}
            className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1 uppercase tracking-wider">To</label>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)}
            className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" />
        </div>
        <button type="submit"
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-violet-700 shadow-lg shadow-violet-500/20 transition-all text-sm">
          <Calendar className="w-4 h-4" /> Apply
        </button>
        <button type="button" onClick={() => {
          const d = new Date(); d.setFullYear(d.getFullYear() - 1);
          setFrom(d.toISOString().split("T")[0]);
          setTo(new Date().toISOString().split("T")[0]);
          load(d.toISOString().split("T")[0], new Date().toISOString().split("T")[0]);
        }}
          className="px-4 py-2.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 rounded-xl text-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-all">
          Last 12 Months
        </button>
      </form>

      {data && data.transactionCount === 0 ? (
        <EmptyState icon="transactions" title="No data for this period"
          description="Try adjusting the date range or add some transactions first." />
      ) : data ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-slide-up stagger-2">
            {[
              { label: "Income", value: data.totalIncome, color: "text-emerald-600 dark:text-emerald-400", icon: ArrowUpRight },
              { label: "Expenses", value: data.totalExpense, color: "text-red-600 dark:text-red-400", icon: ArrowDownRight },
              { label: "Net Savings", value: data.netSavings, color: data.netSavings >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400", icon: TrendingUp },
              { label: "Transactions", value: data.transactionCount, color: "text-blue-600 dark:text-blue-400", icon: TrendingUp },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="card-glass rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">{card.label}</span>
                    <Icon className="w-4 h-4 text-slate-400" />
                  </div>
                  <p className={`text-2xl font-bold ${card.color}`}>
                    ${typeof card.value === "number" ? formatCurrency(card.value) : card.value}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card-glass rounded-xl p-6 animate-slide-up stagger-3">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Income vs Expenses</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data.monthlyTrend.map((m) => ({ ...m, month: formatMonth(m.month) }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" strokeOpacity={0.3} />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Line type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="card-glass rounded-xl p-6 animate-slide-up stagger-4">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Spending by Category</h2>
              {data.categoryBreakdown.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={data.categoryBreakdown} cx="50%" cy="50%" outerRadius={100} dataKey="value"
                      label={(e: any) => `${e.name} (${((e.percent ?? 0) * 100).toFixed(0)}%)`}>
                      {data.categoryBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-slate-400">
                  <p className="text-sm">No expense data</p>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card-glass rounded-xl p-6 animate-slide-up stagger-5">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Monthly Summary</h2>
              <div className="space-y-3">
                {data.monthlyTrend.slice(-6).reverse().map((m) => (
                  <div key={m.month} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-700 last:border-0">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{formatMonth(m.month)}</span>
                    <div className="text-right">
                      <p className="text-xs text-emerald-600 dark:text-emerald-400">+${formatCurrency(m.income)}</p>
                      <p className="text-xs text-red-600 dark:text-red-400">-${formatCurrency(m.expense)}</p>
                      <p className={`text-xs font-semibold ${m.income - m.expense >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                        Net: ${formatCurrency(m.income - m.expense)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="card-glass rounded-xl p-6 animate-slide-up stagger-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Top Categories</h2>
              {data.categoryBreakdown.length > 0 ? (
                <div className="space-y-3">
                  {data.categoryBreakdown.slice(0, 8).map((cat, i) => {
                    const pct = data.totalExpense > 0 ? (cat.value / data.totalExpense) * 100 : 0;
                    return (
                      <div key={cat.name} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                            <span className="text-slate-700 dark:text-slate-300">{cat.name}</span>
                          </div>
                          <span className="font-medium text-slate-900 dark:text-white">${formatCurrency(cat.value)}</span>
                        </div>
                        <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${pct}%`, backgroundColor: COLORS[i % COLORS.length] }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center justify-center h-[200px] text-slate-400">
                  <p className="text-sm">No expense data</p>
                </div>
              )}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
