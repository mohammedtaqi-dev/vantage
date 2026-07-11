"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { ArrowUpRight, ArrowDownRight, Wallet, TrendingUp, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { CardSkeleton, TableSkeleton } from "@/components/Skeleton";
import { MiniSparkline } from "@/components/MiniSparkline";
import { WelcomeChecklist } from "@/components/WelcomeChecklist";
import { EmptyState } from "@/components/EmptyState";
import { formatCurrency } from "@/lib/format";

const COLORS = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#14b8a6", "#f97316", "#6366f1", "#84cc16"];

interface DashboardData {
  transactions: { id: string; amount: number; type: string; category: string; description: string; date: string; account: { name: string; currency: string } }[];
  summary: { totalSpent: number; totalIncome: number; netSavings: number };
  categoryBreakdown: Record<string, number>;
  accounts: { id: string; name: string; type: string; balance: number; currency: string }[];
}

function AnimatedNumber({ value, prefix = "" }: { value: number; prefix?: string }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const duration = 800;
    const steps = 30;
    const increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplay(value);
        clearInterval(timer);
      } else {
        setDisplay(current);
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value]);

  return <span>{prefix}{display.toFixed(0)}</span>;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="card-glass p-3 rounded-xl shadow-xl">
        <p className="text-sm font-medium text-slate-900 dark:text-white">{label}</p>
        <p className="text-sm text-blue-600 font-semibold">${formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [sparkData, setSparkData] = useState<{ income: number[]; expense: number[] }>({ income: [], expense: [] });

  useEffect(() => {
    async function load() {
      const [txRes, insRes, accRes, spRes] = await Promise.all([
        fetch("/api/transactions"),
        fetch("/api/insights"),
        fetch("/api/accounts"),
        fetch("/api/sparklines"),
      ]);
      const txData = await txRes.json();
      const insData = await insRes.json();
      const accData = await accRes.json();
      const spData = await spRes.json();
      setData({
        transactions: txData.transactions || [],
        summary: insData.summary || { totalSpent: 0, totalIncome: 0, netSavings: 0 },
        categoryBreakdown: insData.categoryBreakdown || {},
        accounts: accData.accounts || [],
      });
      const months = spData.months || [];
      setSparkData({
        income: months.map((m: any) => m.income),
        expense: months.map((m: any) => m.expense),
      });
    }
    load();
  }, []);

  if (!data) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-shimmer rounded-lg" />
      <div data-tour="summary-cards" className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-[350px] animate-shimmer rounded-xl" />
          <div className="h-[350px] animate-shimmer rounded-xl" />
        </div>
        <TableSkeleton />
      </div>
    );
  }

  const pieData = Object.entries(data.categoryBreakdown).map(([name, value]) => ({ name, value }));
  const recentTx = data.transactions.slice(0, 5);
  const totalBalance = data.accounts.reduce((sum, a) => sum + a.balance, 0);
  const hasData = data.accounts.length > 0 && data.transactions.length > 0;

  return (
    <div className="space-y-6">
      <div className="animate-fade-in">
        <h1 className="text-xl sm:text-2xl font-bold text-gradient">Dashboard</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Your financial overview at a glance</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: "Total Balance", value: totalBalance, prefix: "$", icon: Wallet, color: "blue", stagger: 1, spark: sparkData.income },
          { label: "Income", value: data.summary.totalIncome, prefix: "$", icon: ArrowUpRight, color: "emerald", stagger: 2, spark: sparkData.income },
          { label: "Spent", value: data.summary.totalSpent, prefix: "$", icon: ArrowDownRight, color: "red", stagger: 3, spark: sparkData.expense },
          { label: "Savings", value: data.summary.netSavings, prefix: "$", icon: TrendingUp, color: data.summary.netSavings >= 0 ? "emerald" : "red", stagger: 4, spark: sparkData.expense.map((e, i) => sparkData.income[i] - e) },
          { label: "Accounts", value: data.accounts.length, icon: Wallet, color: "purple", stagger: 5, spark: undefined },
        ].map((card) => {
          const Icon = card.icon;
          const colorMap: Record<string, string> = {
            blue: "from-blue-500 to-violet-600",
            emerald: "from-emerald-500 to-emerald-600",
            red: "from-red-500 to-red-600",
            purple: "from-purple-500 to-purple-600",
          };
          const sparkColor = card.color === "red" ? "#ef4444" : card.color === "emerald" ? "#10b981" : card.color === "purple" ? "#8b5cf6" : "#3b82f6";
          return (
            <div
              key={card.label}
              className={`card-glass rounded-xl p-5 stagger-${card.stagger} animate-slide-up`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">{card.label}</span>
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${colorMap[card.color]} flex items-center justify-center shadow-sm`}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
              </div>
              <p className={`text-2xl font-bold ${card.color === "red" ? "text-red-600 dark:text-red-400" : card.color === "emerald" ? "text-emerald-600 dark:text-emerald-400" : "text-slate-900 dark:text-white"}`}>
                {card.prefix ?? ""}<AnimatedNumber value={card.value} />
              </p>
              {card.spark && card.spark.length > 1 && (
                <div className="mt-1.5 -ml-1">
                  <MiniSparkline data={card.spark} color={sparkColor} height={32} width={140} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!hasData ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <EmptyState
              icon="accounts"
              title="Welcome to Vantage!"
              description="Start tracking your finances by adding an account and recording your first transaction."
              action={{ label: "Add Account", href: "/accounts" }}
            />
          </div>
          <WelcomeChecklist />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card-glass rounded-xl p-6 animate-slide-up stagger-1">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Spending by Category</h2>
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" outerRadius={100} dataKey="value"
                      label={(e: any) => `${e.name ?? ""} ${((e.percent ?? 0) * 100).toFixed(0)}%`}>
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-slate-400 dark:text-slate-500">
                  <p className="text-sm">No transactions yet</p>
                </div>
              )}
            </div>
            <div className="card-glass rounded-xl p-6 animate-slide-up stagger-2">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Income vs Expenses</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={[{ name: "Income", amount: data.summary.totalIncome }, { name: "Expenses", amount: data.summary.totalSpent }]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" strokeOpacity={0.3} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={13} />
                  <YAxis stroke="#94a3b8" fontSize={13} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                    {[data.summary.totalIncome, data.summary.totalSpent].map((_, i) => (
                      <Cell key={i} fill={i === 0 ? "#10b981" : "#ef4444"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card-glass rounded-xl animate-fade-in">
            <div className="flex items-center justify-between p-6 pb-4">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Recent Transactions</h2>
              <Link href="/transactions" className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {recentTx.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-700">
                {recentTx.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between px-6 py-3.5 row-hover">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                        tx.type === "income" ? "bg-emerald-100 dark:bg-emerald-900/30" : "bg-red-100 dark:bg-red-900/30"
                      }`}>
                        {tx.type === "income" ? (
                          <ArrowUpRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <ArrowDownRight className="w-4 h-4 text-red-600 dark:text-red-400" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white text-sm">{tx.description}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{tx.category} &middot; {tx.account?.name}</p>
                      </div>
                    </div>
                    <span className={`font-semibold text-sm ${tx.type === "income" ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
                      {tx.type === "income" ? "+" : "-"}{formatCurrency(tx.amount, tx.account?.currency)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon="transactions"
                title="No transactions yet"
                description="Record your first transaction to start tracking your spending."
                action={{ label: "Add Transaction", href: "/transactions" }}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}
