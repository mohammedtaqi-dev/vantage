"use client";

import { useState, useEffect } from "react";
import {
  HeartPulse, AlertTriangle, Repeat, TrendingUp,
  ArrowUpRight, ArrowDownRight,
  PiggyBank, Shield, Wallet,
} from "lucide-react";
import { formatCurrency } from "@/lib/format";

type Tab = "health" | "anomalies" | "subscriptions" | "forecast";

const tabs: { id: Tab; label: string; icon: any }[] = [
  { id: "health", label: "Health Score", icon: HeartPulse },
  { id: "anomalies", label: "Anomalies", icon: AlertTriangle },
  { id: "subscriptions", label: "Subscriptions", icon: Repeat },
  { id: "forecast", label: "Forecast", icon: TrendingUp },
];

export default function InsightsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("health");

  const [healthData, setHealthData] = useState<any>(null);
  const [anomalies, setAnomalies] = useState<any[]>([]);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [forecast, setForecast] = useState<any>(null);

  useEffect(() => {
    if (activeTab === "health" && !healthData) fetchHealth();
    if (activeTab === "anomalies" && anomalies.length === 0) fetchAnomalies();
    if (activeTab === "subscriptions" && subscriptions.length === 0) fetchSubscriptions();
    if (activeTab === "forecast" && !forecast) fetchForecast();
  }, [activeTab]);

  async function fetchHealth() {
    const res = await fetch("/api/health-score");
    const data = await res.json();
    setHealthData(data);
  }

  async function fetchAnomalies() {
    const res = await fetch("/api/anomalies");
    const data = await res.json();
    setAnomalies(data.anomalies || []);
  }

  async function fetchSubscriptions() {
    const res = await fetch("/api/subscriptions");
    const data = await res.json();
    setSubscriptions(data.subscriptions || []);
  }

  async function fetchForecast() {
    const res = await fetch("/api/forecast");
    const data = await res.json();
    setForecast(data);
  }

  function ScoreGauge({ score, label, detail, max = 100 }: { score: number; label: string; detail: string; max?: number }) {
    const pct = Math.min((score / max) * 100, 100);
    const color = pct >= 80 ? "from-emerald-500 to-emerald-600" : pct >= 60 ? "from-blue-500 to-blue-600" : pct >= 40 ? "from-yellow-500 to-yellow-600" : "from-red-500 to-red-600";
    return (
      <div className="card-hover card-glass rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">{label}</span>
          <span className="text-xl sm:text-2xl font-bold text-gradient">{score}</span>
        </div>
        <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2.5 mb-2">
          <div className={`h-2.5 rounded-full bg-gradient-to-r ${color} transition-all duration-1000`} style={{ width: `${pct}%` }} />
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">{detail}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="animate-fade-in">
        <h1 className="text-xl sm:text-2xl font-bold text-gradient">AI Insights</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Your intelligent financial command center</p>
      </div>

      <div data-tour="page-content" className="flex gap-1 sm:gap-2 overflow-x-auto pb-2 -mx-1 px-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`btn-press flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? "bg-blue-600 text-white shadow-lg shadow-violet-500/20"
                  : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
              }`}
            >
              <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "health" && (
        <div className="space-y-4 animate-fade-in">
          {healthData ? (
            <>
              <div className="bg-gradient-to-br from-blue-500 to-violet-600 rounded-2xl p-6 sm:p-8 shadow-xl text-center">
                <p className="text-sm text-blue-100 font-medium uppercase tracking-wider">Financial Health Score</p>
                <p className="text-5xl sm:text-6xl font-bold text-white mt-3">{healthData.overall}</p>
                <p className="text-lg text-blue-200 mt-2">{healthData.rating}</p>
                <div className="w-full bg-white/20 rounded-full h-2 mt-4 max-w-sm mx-auto">
                  <div className="h-2 rounded-full bg-white transition-all duration-1000" style={{ width: `${healthData.overall}%` }} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Object.values(healthData.scores).map((s: any) => (
                  <ScoreGauge key={s.label} score={s.score} label={s.label} detail={s.detail} />
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Income", value: `$${healthData.summary.totalIncome.toFixed(0)}`, icon: ArrowUpRight, color: "emerald" },
                  { label: "Spent", value: `$${healthData.summary.totalExpense.toFixed(0)}`, icon: ArrowDownRight, color: "red" },
                  { label: "Balance", value: `$${healthData.summary.totalBalance.toFixed(0)}`, icon: Wallet, color: "blue" },
                  { label: "Savings Rate", value: `${healthData.summary.savingsRate.toFixed(0)}%`, icon: PiggyBank, color: "purple" },
                ].map((s) => {
                  const Icon = s.icon;
                  return (
                    <div key={s.label} className="card-glass rounded-xl p-4">
                      <Icon className={`w-4 h-4 mb-2 ${s.color === "emerald" ? "text-emerald-500" : s.color === "red" ? "text-red-500" : s.color === "blue" ? "text-blue-500" : "text-purple-500"}`} />
                      <p className="text-xs text-slate-500 dark:text-slate-400">{s.label}</p>
                      <p className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">{s.value}</p>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-64">
              <div className="animate-shimmer h-8 w-48 rounded-lg" />
            </div>
          )}
        </div>
      )}

      {activeTab === "anomalies" && (
        <div className="animate-fade-in space-y-4">
          {anomalies.length > 0 ? (
            anomalies.map((a, i) => (
              <div key={a.id} className={`card-hover card-glass rounded-xl p-5 animate-slide-up stagger-${Math.min(i + 1, 5)}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className={`p-2 rounded-lg flex-shrink-0 ${
                      a.severity === "high" ? "bg-red-100 dark:bg-red-900/30" :
                      a.severity === "medium" ? "bg-yellow-100 dark:bg-yellow-900/30" :
                      "bg-blue-100 dark:bg-blue-900/30"
                    }`}>
                      <AlertTriangle className={`w-4 h-4 ${
                        a.severity === "high" ? "text-red-600" :
                        a.severity === "medium" ? "text-yellow-600" :
                        "text-blue-600"
                      }`} />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">{a.description}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{a.category} &middot; {new Date(a.date).toLocaleDateString()} &middot; {a.accountName}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-lg font-bold text-red-600">${formatCurrency(a.amount)}</span>
                        <span className="text-xs text-slate-400">vs avg ${formatCurrency(a.averageAmount)}</span>
                        <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${
                          a.deviation > 200 ? "bg-red-100 dark:bg-red-900/30 text-red-600" : "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600"
                        }`}>
                          +{a.deviation}%
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full flex-shrink-0 capitalize ${
                    a.severity === "high" ? "bg-red-100 dark:bg-red-900/30 text-red-600" :
                    a.severity === "medium" ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600" :
                    "bg-blue-100 dark:bg-blue-900/30 text-blue-600"
                  }`}>{a.severity}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-16 text-slate-400 dark:text-slate-500 card-glass rounded-xl">
              <Shield className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="font-medium text-slate-600 dark:text-slate-300">No anomalies detected</p>
              <p className="text-sm mt-1">Add more transactions and check back</p>
            </div>
          )}
        </div>
      )}

      {activeTab === "subscriptions" && (
        <div className="animate-fade-in space-y-4">
          {subscriptions.length > 0 ? (
            <>
              <div className="card-glass rounded-xl p-5 flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Estimated yearly spend on subscriptions</p>
                  <p className="text-xl sm:text-2xl font-bold text-gradient">
                    ${formatCurrency(subscriptions.reduce((s, sub) => s + sub.estimatedYearly, 0))}
                  </p>
                </div>
                <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-xl">
                  <Repeat className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
              </div>
              {subscriptions.map((sub, i) => (
                <div key={sub.id} className={`card-hover card-glass rounded-xl p-5 animate-slide-up stagger-${Math.min(i + 1, 5)}`}>
                  <div className="flex items-center justify-between">
                    <div className="min-w-0 flex-1 mr-3">
                      <p className="font-medium text-slate-900 dark:text-white capitalize">{sub.description}</p>
                      <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
                        <span>{sub.category}</span>
                        <span>&middot;</span>
                        <span className="capitalize">{sub.frequency}</span>
                        <span>&middot;</span>
                        <span>{sub.occurrences} payments</span>
                        {sub.consistentAmount && (
                          <>
                            <span>&middot;</span>
                            <span className="text-emerald-600 dark:text-emerald-400">Fixed amount</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-slate-900 dark:text-white">${formatCurrency(sub.amount)}<span className="text-xs text-slate-400 font-normal">/mo</span></p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">${formatCurrency(sub.estimatedYearly)}/yr</p>
                    </div>
                  </div>
                </div>
              ))}
            </>
          ) : (
            <div className="text-center py-16 text-slate-400 dark:text-slate-500 card-glass rounded-xl">
              <Repeat className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="font-medium text-slate-600 dark:text-slate-300">No subscriptions found</p>
              <p className="text-sm mt-1">Add transactions with similar descriptions to detect recurring payments</p>
            </div>
          )}
        </div>
      )}

      {activeTab === "forecast" && (
        <div className="animate-fade-in space-y-4">
          {forecast ? (
            <>
              <div className="bg-gradient-to-br from-blue-500 to-violet-600 rounded-2xl p-6 sm:p-8 shadow-xl">
                <p className="text-sm text-blue-100 font-medium uppercase tracking-wider">Prediction for {forecast.nextMonth}</p>
                <div className="grid grid-cols-3 gap-4 mt-4">
                  <div>
                    <p className="text-xs text-blue-200">Income</p>
                    <p className="text-xl sm:text-2xl font-bold text-white">${forecast.predictedIncome.toFixed(0)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-blue-200">Expenses</p>
                    <p className="text-xl sm:text-2xl font-bold text-white">${forecast.predictedExpense.toFixed(0)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-blue-200">Savings</p>
                    <p className={`text-xl sm:text-2xl font-bold ${forecast.predictedSavings >= 0 ? "text-emerald-300" : "text-red-300"}`}>
                      ${forecast.predictedSavings.toFixed(0)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-4">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    forecast.confidence === "high" ? "bg-emerald-500/30 text-emerald-200" :
                    forecast.confidence === "medium" ? "bg-yellow-500/30 text-yellow-200" :
                    "bg-slate-500/30 text-slate-200"
                  }`}>{forecast.confidence} confidence</span>
                  <span className="text-xs text-blue-200">Based on {forecast.monthlyHistory?.length || 0} months of data</span>
                </div>
              </div>

              {forecast.monthlyHistory && forecast.monthlyHistory.length > 0 && (
                <div className="card-glass rounded-xl p-5">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Monthly History</h3>
                  <div className="divide-y divide-slate-100 dark:divide-slate-700">
                    {forecast.monthlyHistory.map((m: any) => (
                      <div key={m.month} className="flex items-center justify-between py-2.5">
                        <span className="text-sm text-slate-700 dark:text-slate-300">{m.month}</span>
                        <div className="flex gap-4 text-sm">
                          <span className="text-emerald-600 dark:text-emerald-400">+${m.income.toFixed(0)}</span>
                          <span className="text-red-600 dark:text-red-400">-${m.expense.toFixed(0)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {forecast.predictedByCategory && forecast.predictedByCategory.length > 0 && (
                <div className="card-glass rounded-xl p-5">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Predicted Spending by Category</h3>
                  <div className="space-y-2">
                    {forecast.predictedByCategory.map((c: any) => (
                      <div key={c.category} className="flex items-center justify-between text-sm">
                        <span className="text-slate-700 dark:text-slate-300">{c.category}</span>
                        <span className="font-medium text-slate-900 dark:text-white">${formatCurrency(c.predicted)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex items-center justify-center h-64">
              <div className="animate-shimmer h-8 w-48 rounded-lg" />
            </div>
          )}
        </div>
      )}

    </div>
  );
}
