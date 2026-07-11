"use client";

import { useState, useEffect } from "react";
import { Plus, X, Trash2, Wallet } from "lucide-react";
import { Select } from "@/components/Select";
import { EmptyState } from "@/components/EmptyState";
import { formatCurrency } from "@/lib/format";

interface Envelope {
  id: string;
  name: string;
  category: string;
  allocated: number;
  spent: number;
  month: number;
  year: number;
  rollover: boolean;
}

interface Category {
  id: string;
  name: string;
}

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export default function EnvelopesPage() {
  const [envelopes, setEnvelopes] = useState<Envelope[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [topUpId, setTopUpId] = useState<string | null>(null);
  const [topUpAmount, setTopUpAmount] = useState("");
  const now = new Date();
  const [form, setForm] = useState({
    name: "", category: "", allocated: "", month: now.getMonth() + 1, year: now.getFullYear(), rollover: false,
  });

  async function load() {
    const [eRes, cRes] = await Promise.all([
      fetch("/api/envelopes"),
      fetch("/api/categories"),
    ]);
    const eData = await eRes.json();
    const cData = await cRes.json();
    setEnvelopes(eData.envelopes || []);
    setCategories(cData.categories || []);
  }

  useEffect(() => { load(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/envelopes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form, allocated: parseFloat(form.allocated) || 0,
      }),
    });
    if (res.ok) {
      setShowForm(false);
      setForm({ name: "", category: categories[0]?.name || "Other", allocated: "", month: now.getMonth() + 1, year: now.getFullYear(), rollover: false });
      load();
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this envelope?")) return;
    await fetch(`/api/envelopes/${id}`, { method: "DELETE" });
    load();
  }

  async function handleTopUp(id: string) {
    const amount = parseFloat(topUpAmount);
    if (!amount || amount <= 0) return;
    await fetch(`/api/envelopes/${id}/top-up`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount }),
    });
    setTopUpId(null);
    setTopUpAmount("");
    load();
  }

  const currentEnvelopes = envelopes.filter(
    (e) => e.month === now.getMonth() + 1 && e.year === now.getFullYear()
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between animate-fade-in">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gradient">Envelopes</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{currentEnvelopes.length} envelopes this month</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="btn-press flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-violet-700 shadow-lg shadow-violet-500/20 transition-all text-sm">
          <Plus className="w-4 h-4" /> New Envelope
        </button>
      </div>

      {showForm && (
        <div onClick={() => setShowForm(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div onClick={(e) => e.stopPropagation()} className="card-glass rounded-2xl p-6 w-full max-w-md shadow-2xl animate-scale-in">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">New Envelope</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Allocate money for a category</p>
              </div>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Name</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="Groceries" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Category</label>
                <Select value={form.category} onChange={(v) => setForm({ ...form, category: v })}
                  options={categories.map((c) => ({ value: c.name, label: c.name }))}
                  placeholder="Select category" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Allocate</label>
                <input type="number" step="0.01" value={form.allocated} onChange={(e) => setForm({ ...form, allocated: e.target.value })} required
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
              <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <input type="checkbox" checked={form.rollover} onChange={(e) => setForm({ ...form, rollover: e.target.checked })}
                  className="rounded border-slate-300 dark:border-slate-600" />
                Roll over unused to next month
              </label>
              <button type="submit"
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-violet-700 shadow-lg shadow-violet-500/20 transition-all btn-press">
                Create Envelope
              </button>
            </form>
          </div>
        </div>
      )}

      {envelopes.length > 0 ? (
        <div className="space-y-3">
          {envelopes.map((env, i) => {
            const remaining = env.allocated - env.spent;
            const pct = env.allocated > 0 ? (env.spent / env.allocated) * 100 : 0;
            const over = env.spent > env.allocated;
            const isCurrent = env.month === now.getMonth() + 1 && env.year === now.getFullYear();
            return (
              <div key={env.id} className={`card-glass rounded-xl p-5 animate-slide-up stagger-${Math.min(i + 1, 5)} ${!isCurrent ? "opacity-60" : ""}`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-sm">
                      <Wallet className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-white">{env.name}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{env.category} &middot; {months[env.month - 1]} {env.year}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isCurrent && (
                      <button onClick={() => { setTopUpId(env.id); setTopUpAmount(""); }}
                        className="px-3 py-1.5 text-xs font-medium bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all">
                        Top Up
                      </button>
                    )}
                    <button onClick={() => handleDelete(env.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-3">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">Allocated</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">${formatCurrency(env.allocated)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">Spent</p>
                    <p className="text-sm font-semibold text-red-600">${formatCurrency(env.spent)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">Remaining</p>
                    <p className={`text-sm font-semibold ${remaining >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                      ${formatCurrency(remaining)}
                    </p>
                  </div>
                </div>

                <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2.5">
                  <div className={`h-2.5 rounded-full transition-all ${over ? "bg-red-500" : "bg-blue-500"}`}
                    style={{ width: `${Math.min(pct, 100)}%` }} />
                </div>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{pct.toFixed(0)}% used</p>

                {topUpId === env.id && (
                  <form onSubmit={(e) => { e.preventDefault(); handleTopUp(env.id); }}
                    className="mt-3 flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                    <input type="number" step="0.01" value={topUpAmount} onChange={(e) => setTopUpAmount(e.target.value)}
                      placeholder="Amount" autoFocus
                      className="flex-1 px-3 py-1.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" />
                    <button type="submit"
                      className="px-4 py-1.5 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-lg text-sm font-medium hover:from-blue-600 hover:to-violet-700 transition-all">
                      Add
                    </button>
                    <button type="button" onClick={() => setTopUpId(null)}
                      className="px-3 py-1.5 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-all">
                      Cancel
                    </button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState icon="budgets" title="No envelopes yet" description="Create an envelope to allocate money and track spending by category." action={{ label: "New Envelope", onClick: () => setShowForm(true) }} />
      )}
    </div>
  );
}
