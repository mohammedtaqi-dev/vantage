"use client";

import { useState, useEffect } from "react";
import { Plus, X, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import { Select } from "@/components/Select";
import { EmptyState } from "@/components/EmptyState";
import { CardSkeleton } from "@/components/Skeleton";
import { formatCurrency } from "@/lib/format";
import { useToast } from "@/components/Toast";

interface Budget {
  id: string;
  category: string;
  amount: number;
  spent: number;
  month: number;
  year: number;
  rollover: boolean;
  rolloverAccountId?: string | null;
}

interface Account {
  id: string;
  name: string;
  type: string;
}

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

interface Category {
  id: string;
  name: string;
}

export default function BudgetsPage() {
  const { toast } = useToast();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [rolling, setRolling] = useState(false);
  const now = new Date();
  const [viewMonth, setViewMonth] = useState(now.getMonth() + 1);
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ category: "", amount: "", month: now.getMonth() + 1, year: now.getFullYear() });

  async function loadBudgets() {
    const [res, catRes, accRes] = await Promise.all([
      fetch("/api/budgets"),
      fetch("/api/categories"),
      fetch("/api/accounts"),
    ]);
    const data = await res.json();
    const catData = await catRes.json();
    const accData = await accRes.json();
    setBudgets(data.budgets || []);
    setCategories(catData.categories || []);
    setAccounts(accData.accounts || []);
    setLoading(false);
    if (!form.category && catData.categories?.length > 0) {
      setForm((f) => ({ ...f, category: catData.categories[0].name }));
    }
  }

  useEffect(() => { loadBudgets(); }, []);

  function prevMonth() {
    if (viewMonth === 1) { setViewMonth(12); setViewYear(viewYear - 1); }
    else { setViewMonth(viewMonth - 1); }
  }

  function nextMonth() {
    if (viewMonth === 12) { setViewMonth(1); setViewYear(viewYear + 1); }
    else { setViewMonth(viewMonth + 1); }
  }

  async function handleRollover() {
    setRolling(true);
    const res = await fetch("/api/budgets/rollover", { method: "POST" });
    const data = await res.json();
    if (data.rolledOver) {
      toast(`Rolled over ${data.results.length} budget(s) to next month`);
      loadBudgets();
    } else {
      toast("No rollover budgets to process", "info");
    }
    setRolling(false);
  }

  async function toggleRollover(budget: Budget, accountId?: string | null) {
    const res = await fetch(`/api/budgets/${budget.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rollover: !budget.rollover,
        rolloverAccountId: accountId !== undefined ? accountId : budget.rolloverAccountId,
      }),
    });
    if (res.ok) loadBudgets();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/budgets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, amount: parseFloat(form.amount) }),
    });
    if (res.ok) {
      setShowForm(false);
      setForm({ category: categories[0]?.name || "Other", amount: "", month: now.getMonth() + 1, year: now.getFullYear() });
      loadBudgets();
    }
  }

  const filteredBudgets = budgets.filter((b) => b.month === viewMonth && b.year === viewYear);
  const isCurrentMonth = viewMonth === now.getMonth() + 1 && viewYear === now.getFullYear();

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl sm:text-2xl font-bold text-gradient">Budgets</h1>
        <button onClick={() => setShowForm(true)}
          className="btn-press flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-violet-700 shadow-lg shadow-violet-500/20 transition-all text-sm">
          <Plus className="w-4 h-4" /> Add Budget
        </button>
      </div>

      <div className="flex items-center justify-between card-glass rounded-xl p-3">
        <button onClick={prevMonth} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-all">
          <ChevronLeft className="w-5 h-5 text-slate-600 dark:text-slate-300" />
        </button>
        <div className="text-center">
          <p className="text-lg font-semibold text-slate-900 dark:text-white">{months[viewMonth - 1]} {viewYear}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{filteredBudgets.length} budgets{isCurrentMonth ? " (current)" : ""}</p>
        </div>
        <button onClick={nextMonth} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-all">
          <ChevronRight className="w-5 h-5 text-slate-600 dark:text-slate-300" />
        </button>
      </div>

      {showForm && (
        <div onClick={() => setShowForm(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div onClick={(e) => e.stopPropagation()} className="card-glass rounded-2xl p-6 w-full max-w-md shadow-2xl animate-scale-in">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">New Budget</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Set a monthly spending limit</p>
              </div>
              <button onClick={() => setShowForm(false)}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Category</label>
                <Select value={form.category} onChange={(v) => setForm({ ...form, category: v })}
                  options={categories.map((c) => ({ value: c.name, label: c.name }))}
                  placeholder="Select category" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Budget Amount</label>
                <input type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="0.00" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Month</label>
                  <Select value={String(form.month)} onChange={(v) => setForm({ ...form, month: parseInt(v) })}
                    options={months.map((m, i) => ({ value: String(i + 1), label: m }))}
                    placeholder="Select month" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Year</label>
                  <input type="number" value={form.year} onChange={(e) => setForm({ ...form, year: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" />
                </div>
              </div>
              <button type="submit"
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-violet-700 shadow-lg shadow-violet-500/20 transition-all btn-press">
                Create Budget
              </button>
            </form>
          </div>
        </div>
      )}

      {budgets.length > 0 && isCurrentMonth && (
        <div className="flex items-center justify-end">
          <button onClick={handleRollover} disabled={rolling}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium card-glass text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/80 transition-all disabled:opacity-50">
            <RefreshCw className={`w-4 h-4 ${rolling ? "animate-spin" : ""}`} />
            Process Rollovers
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : filteredBudgets.length > 0 ? (
        <div data-tour="page-content" className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {filteredBudgets.map((budget) => {
            const pct = budget.amount > 0 ? (budget.spent / budget.amount) * 100 : 0;
            const over = budget.spent > budget.amount;
            return (
              <div key={budget.id} className="card-glass rounded-xl p-4 sm:p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-slate-900 dark:text-white">{budget.category}</h3>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleRollover(budget, null)}
                      className={`text-[10px] font-medium px-2 py-0.5 rounded-full border transition-all ${
                        budget.rollover
                          ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-700"
                          : "bg-slate-100 dark:bg-slate-700/50 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-600"
                      }`}
                    >
                      {budget.rollover ? (budget.rolloverAccountId ? "→ Savings" : "→ Budget") : "Rollover"}
                    </button>
                    <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{months[budget.month - 1]} {budget.year}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Spent</span>
                  <span className={`text-xs sm:text-sm font-medium ${over ? "text-red-600" : "text-slate-900 dark:text-white"}`}>
                    ${formatCurrency(budget.spent)} / ${formatCurrency(budget.amount)}
                  </span>
                </div>
                {budget.rollover && (
                  <div className="mb-2 flex items-center gap-2">
                    <Select
                      value={budget.rolloverAccountId || ""}
                      onChange={(v) => toggleRollover(budget, v || null)}
                      options={[
                        { value: "", label: "Next month budget" },
                        ...accounts.filter((a) => a.type === "savings").map((a) => ({ value: a.id, label: a.name })),
                      ]}
                      triggerClassName="text-[10px] px-2 py-1"
                      className="min-w-[130px]"
                    />
                    {budget.rolloverAccountId ? (
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400">→ Savings</span>
                    ) : (
                      <span className="text-[10px] text-blue-500 dark:text-blue-400">→ Next month</span>
                    )}
                  </div>
                )}
                <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2.5">
                  <div className={`h-2.5 rounded-full transition-all ${over ? "bg-red-500" : pct > 80 ? "bg-yellow-500" : "bg-blue-500"}`}
                    style={{ width: `${Math.min(pct, 100)}%` }} />
                </div>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{pct.toFixed(0)}% used{over && " - Over budget!"}</p>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState icon="budgets" title={budgets.length === 0 ? "No budgets set" : `No budgets for ${months[viewMonth - 1]} ${viewYear}`}
          description={budgets.length === 0 ? "Create a monthly budget to track spending by category." : "Switch to a different month or create a new budget."}
          action={{ label: "Set Budget", onClick: () => setShowForm(true) }} />
      )}
    </div>
  );
}
