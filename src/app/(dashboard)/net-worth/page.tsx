"use client";

import { useEffect, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { CardSkeleton } from "@/components/Skeleton";
import { EmptyState } from "@/components/EmptyState";

interface NetWorthPoint {
  month: string;
  netWorth: number;
}

function formatMonth(month: string) {
  const d = new Date(month + "-01");
  return d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="card-glass p-3 rounded-xl shadow-xl">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-lg font-bold text-slate-900 dark:text-white">
          ${payload[0].value.toLocaleString("en-US", { minimumFractionDigits: 2 })}
        </p>
      </div>
    );
  }
  return null;
};

export default function NetWorthPage() {
  const [data, setData] = useState<NetWorthPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/net-worth");
        const json = await res.json();
        setData(json.netWorth || []);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const current = data[data.length - 1];
  const previous = data[data.length - 2];
  const change = current && previous ? current.netWorth - previous.netWorth : 0;

  return (
    <div className="space-y-6">
      <div className="animate-fade-in">
        <h1 className="text-xl sm:text-2xl font-bold text-gradient">Net Worth</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Your wealth over time</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}
          <div className="lg:col-span-3 h-[400px] animate-shimmer rounded-xl" />
        </div>
      ) : data.length === 0 ? (
          <EmptyState
            icon="net-worth"
            title="No data yet"
            description="Add transactions to see your net worth grow"
            action={{ label: "Add Transaction", href: "/transactions" }}
          />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card-hover card-glass rounded-xl p-5 animate-slide-up stagger-1">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Current Net Worth</p>
              <p className={`text-2xl font-bold ${current.netWorth >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
                ${current.netWorth.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="card-hover card-glass rounded-xl p-5 animate-slide-up stagger-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Monthly Change</p>
              <div className="flex items-center gap-2">
                {change > 0 ? (
                  <TrendingUp className="w-5 h-5 text-emerald-500" />
                ) : change < 0 ? (
                  <TrendingDown className="w-5 h-5 text-red-500" />
                ) : (
                  <Minus className="w-5 h-5 text-slate-400" />
                )}
                <p className={`text-2xl font-bold ${change > 0 ? "text-emerald-600 dark:text-emerald-400" : change < 0 ? "text-red-600 dark:text-red-400" : "text-slate-900 dark:text-white"}`}>
                  ${Math.abs(change).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
            <div className="card-hover card-glass rounded-xl p-5 animate-slide-up stagger-3">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Months Tracked</p>
              <p className="text-xl sm:text-2xl font-bold text-gradient">{data.length}</p>
            </div>
          </div>

          <div className="card-hover card-glass rounded-xl p-6 animate-fade-in">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Net Worth Timeline</h2>
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart data={data.map((d) => ({ ...d, month: formatMonth(d.month) }))}>
                <defs>
                  <linearGradient id="netWorthGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" strokeOpacity={0.3} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={(v: number) => `$${v.toLocaleString()}`} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="netWorth"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  fill="url(#netWorthGradient)"
                  dot={false}
                  activeDot={{ r: 5, fill: "#3b82f6", stroke: "#fff", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}
