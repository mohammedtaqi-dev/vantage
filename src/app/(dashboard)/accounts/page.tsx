"use client";

import { useState, useEffect } from "react";
import { Plus, X, Landmark, Pencil, Trash2, ArrowLeftRight } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { useToast } from "@/components/Toast";
import { CardSkeleton } from "@/components/Skeleton";
import { formatCurrency, CURRENCIES } from "@/lib/format";
import { Select } from "@/components/Select";

interface Account {
  id: string;
  name: string;
  type: string;
  balance: number;
  currency: string;
}

const typeColors: Record<string, string> = {
  checking: "from-blue-500 to-violet-600",
  savings: "from-emerald-500 to-emerald-600",
  cash: "from-yellow-500 to-yellow-600",
  credit: "from-red-500 to-red-600",
  investment: "from-purple-500 to-purple-600",
};

const defaultForm = { name: "", type: "checking", balance: "", currency: "USD" };

export default function AccountsPage() {
  const { toast } = useToast();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Account | null>(null);
  const [showTransfer, setShowTransfer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(defaultForm);
  const [transfer, setTransfer] = useState({ fromAccountId: "", toAccountId: "", amount: "", description: "", date: new Date().toISOString().split("T")[0] });

  async function loadAccounts() {
    const res = await fetch("/api/accounts");
    const data = await res.json();
    setAccounts(data.accounts || []);
    setLoading(false);
  }

  useEffect(() => { loadAccounts(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const url = editing ? `/api/accounts/${editing.id}` : "/api/accounts";
    const method = editing ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: form.name, type: form.type, currency: form.currency, balance: parseFloat(form.balance) || 0 }),
    });
    if (res.ok) {
      toast(editing ? "Account updated" : "Account created");
      setShowForm(false);
      setEditing(null);
      setForm(defaultForm);
      loadAccounts();
    } else {
      toast("Something went wrong", "error");
    }
  }

  async function handleDelete(acc: Account) {
    if (!confirm(`Delete "${acc.name}" and all its transactions?`)) return;
    const res = await fetch(`/api/accounts/${acc.id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Account deleted");
      loadAccounts();
    } else {
      toast("Failed to delete", "error");
    }
  }

  function openEdit(acc: Account) {
    setEditing(acc);
    setForm({ name: acc.name, type: acc.type, balance: "", currency: acc.currency });
    setShowForm(true);
  }

  function openAdd() {
    setEditing(null);
    setForm(defaultForm);
    setShowForm(true);
  }

  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gradient">Accounts</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{accounts.length} accounts</p>
        </div>
        <button onClick={openAdd}
          className="btn-press flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-violet-700 shadow-lg shadow-violet-500/20 transition-all text-sm">
          <Plus className="w-4 h-4" /> Add Account
        </button>
        <button onClick={() => setShowTransfer(true)}
          className="btn-press flex items-center justify-center gap-2 px-5 py-2.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 rounded-xl font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-all text-sm shadow-sm">
          <ArrowLeftRight className="w-4 h-4" /> Transfer
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : (
        <>
          <div data-tour="page-content" className="bg-gradient-to-br from-blue-500 to-violet-600 rounded-2xl p-6 shadow-xl animate-slide-up">
            <p className="text-sm text-blue-100 font-medium uppercase tracking-wider">Total Balance</p>
            <p className="text-3xl font-bold text-white mt-2">{formatCurrency(totalBalance)}</p>
            <div className="flex gap-2 mt-4">
              {accounts.map((a) => (
                <span key={a.id} className="px-2 py-0.5 bg-white/20 rounded-full text-xs text-white">{a.name}</span>
              ))}
            </div>
          </div>

          {showForm && (
            <div onClick={() => { setShowForm(false); setEditing(null); }} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div onClick={(e) => e.stopPropagation()} className="card-glass rounded-2xl p-6 w-full max-w-md shadow-2xl animate-scale-in">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {editing ? "Edit Account" : "New Account"}
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                      {editing ? "Update account details" : "Add a new bank or cash account"}
                    </p>
                  </div>
                  <button onClick={() => { setShowForm(false); setEditing(null); }} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors" aria-label="Close">
                    <X className="w-5 h-5 text-slate-500" />
                  </button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Name</label>
                    <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="Chase Checking" />
                  </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Type</label>
                      <Select
                        value={form.type}
                        onChange={(v) => setForm({ ...form, type: v })}
                        options={[
                          { value: "checking", label: "Checking" },
                          { value: "savings", label: "Savings" },
                          { value: "cash", label: "Cash" },
                          { value: "credit", label: "Credit Card" },
                          { value: "investment", label: "Investment" },
                        ]}
                      />
                    </div>
                   <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Currency</label>
                      <Select
                        value={form.currency}
                        onChange={(v) => setForm({ ...form, currency: v })}
                        options={CURRENCIES.map((c) => ({ value: c.code, label: `${c.code} - ${c.name} (${c.symbol})` }))}
                      />
                    </div>
                   {!editing && (
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Starting Balance</label>
                      <input type="number" step="0.01" value={form.balance} onChange={(e) => setForm({ ...form, balance: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="0.00" />
                    </div>
                  )}
                  <button type="submit" className="btn-press w-full py-2.5 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-violet-700 shadow-lg shadow-violet-500/20 transition-all">
                    {editing ? "Update Account" : "Create Account"}
                  </button>
                </form>
              </div>
            </div>
          )}

          {showTransfer && (
            <div onClick={() => setShowTransfer(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div onClick={(e) => e.stopPropagation()} className="card-glass rounded-2xl p-6 w-full max-w-md shadow-2xl animate-scale-in">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Transfer Money</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Move funds between accounts</p>
                  </div>
                  <button onClick={() => setShowTransfer(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors" aria-label="Close">
                    <X className="w-5 h-5 text-slate-500" />
                  </button>
                </div>
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/transfers", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ ...transfer, amount: parseFloat(transfer.amount) }),
                  });
                  if (res.ok) {
                    toast("Transfer completed");
                    setShowTransfer(false);
                    setTransfer({ fromAccountId: "", toAccountId: "", amount: "", description: "", date: new Date().toISOString().split("T")[0] });
                    loadAccounts();
                  } else {
                    const data = await res.json();
                    toast(data.error || "Transfer failed", "error");
                  }
                }} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">From</label>
                      <Select
                        value={transfer.fromAccountId}
                        onChange={(v) => setTransfer({ ...transfer, fromAccountId: v })}
                        placeholder="Select account"
                        options={accounts.map((a) => ({ value: a.id, label: `${a.name} (${formatCurrency(a.balance, a.currency)})` }))}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">To</label>
                      <Select
                        value={transfer.toAccountId}
                        onChange={(v) => setTransfer({ ...transfer, toAccountId: v })}
                        placeholder="Select account"
                        options={accounts.map((a) => ({ value: a.id, label: `${a.name} (${formatCurrency(a.balance, a.currency)})` }))}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Amount</label>
                      <input type="number" step="0.01" value={transfer.amount} onChange={(e) => setTransfer({ ...transfer, amount: e.target.value })} required
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="0.00" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Date</label>
                      <input type="date" value={transfer.date} onChange={(e) => setTransfer({ ...transfer, date: e.target.value })} required
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Description (optional)</label>
                    <input type="text" value={transfer.description} onChange={(e) => setTransfer({ ...transfer, description: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="Moving to savings" />
                  </div>
                  <button type="submit"
                    className="w-full py-3 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-violet-700 shadow-lg shadow-violet-500/20 transition-all">
                    Complete Transfer
                  </button>
                </form>
              </div>
            </div>
          )}

          <div className="grid gap-3 sm:gap-4">
            {accounts.map((acc, i) => (
              <div key={acc.id} className={`card-hover card-glass rounded-xl p-5 flex items-center justify-between animate-slide-up stagger-${Math.min(i + 1, 5)} group`}>
                <div className="flex items-center gap-4">
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${typeColors[acc.type] || "from-slate-500 to-slate-600"} flex items-center justify-center shadow-sm`}>
                    <Landmark className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{acc.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{acc.type} &middot; {acc.currency}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <p className={`font-bold text-xl ${acc.balance >= 0 ? "text-slate-900 dark:text-white" : "text-red-600"}`}>
                    {formatCurrency(acc.balance, acc.currency)}
                  </p>
                  <button onClick={() => openEdit(acc)}
                    className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                    aria-label="Edit account">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(acc)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                    aria-label="Delete account">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {accounts.length === 0 && (
              <EmptyState icon="accounts" title="No accounts yet" description="Add a checking, savings, or credit account to get started." action={{ label: "Add Account", onClick: openAdd }} />
            )}
          </div>
        </>
      )}

      <button onClick={openAdd}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-2xl shadow-xl shadow-violet-500/30 hover:shadow-violet-500/50 hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center lg:hidden btn-press"
        aria-label="Add account">
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
}
