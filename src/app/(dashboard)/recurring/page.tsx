"use client";

import { useState, useEffect } from "react";
import { Plus, X, RefreshCw, Trash2, Calendar, Pencil } from "lucide-react";
import { Select } from "@/components/Select";
import { useToast } from "@/components/Toast";
import { EmptyState } from "@/components/EmptyState";
import { CardSkeleton } from "@/components/Skeleton";
import { formatCurrency } from "@/lib/format";

interface RecurringItem {
  id: string;
  amount: number;
  type: string;
  category: string;
  description: string;
  frequency: string;
  nextDate: string;
  endDate: string | null;
  accountId: string;
  account: { name: string };
}

interface Account {
  id: string;
  name: string;
}

interface Category {
  id: string;
  name: string;
}

const defaultForm = {
  accountId: "",
  amount: "",
  type: "expense" as "income" | "expense",
  category: "Other",
  description: "",
  frequency: "monthly",
  startDate: new Date().toISOString().split("T")[0],
  endDate: "",
};

export default function RecurringPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<RecurringItem[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<RecurringItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [form, setForm] = useState(defaultForm);

  async function load() {
    const [res, accRes, catRes] = await Promise.all([
      fetch("/api/recurring"),
      fetch("/api/accounts"),
      fetch("/api/categories"),
    ]);
    const data = await res.json();
    const accData = await accRes.json();
    const catData = await catRes.json();
    setItems(data.recurring || []);
    setAccounts(accData.accounts || []);
    setCategories(catData.categories || []);
    setLoading(false);
    if (accData.accounts?.length > 0 && !form.accountId) {
      setForm((f) => ({ ...f, accountId: accData.accounts[0].id }));
    }
  }

  useEffect(() => { load(); }, []);

  function openAdd() {
    setEditing(null);
    setForm(defaultForm);
    setShowForm(true);
  }

  function openEdit(item: RecurringItem) {
    setEditing(item);
    setForm({
      accountId: item.accountId,
      amount: String(item.amount),
      type: item.type as "income" | "expense",
      category: item.category,
      description: item.description,
      frequency: item.frequency,
      startDate: item.nextDate.split("T")[0],
      endDate: item.endDate ? item.endDate.split("T")[0] : "",
    });
    setShowForm(true);
  }

  async function handleProcess() {
    setProcessing(true);
    try {
      const res = await fetch("/api/recurring/process", { method: "POST" });
      const data = await res.json();
      toast(`${data.created} transaction(s) created`);
      load();
    } catch {
      toast("Failed to process", "error");
    }
    setProcessing(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const body = {
      accountId: form.accountId,
      amount: parseFloat(form.amount),
      type: form.type,
      category: form.category,
      description: form.description,
      frequency: form.frequency,
      startDate: form.startDate,
      endDate: form.endDate || undefined,
    };
    const url = editing ? `/api/recurring/${editing.id}` : "/api/recurring";
    const method = editing ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      toast(editing ? "Schedule updated" : "Schedule created");
      setShowForm(false);
      setEditing(null);
      setForm(defaultForm);
      load();
    } else {
      toast("Failed to save", "error");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this recurring transaction?")) return;
    const res = await fetch(`/api/recurring/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Deleted");
      load();
    } else {
      toast("Failed to delete", "error");
    }
  }

  function nextDateLabel(d: string, freq: string) {
    const date = new Date(d);
    const formatted = date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    return `${formatted} (${freq})`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gradient">Recurring</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{items.length} active schedules</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleProcess} disabled={processing}
            className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 rounded-xl font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-all text-sm shadow-sm">
            <RefreshCw className={`w-4 h-4 ${processing ? "animate-spin" : ""}`} />
            Process Due
          </button>
          <button onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-violet-700 shadow-lg shadow-violet-500/20 transition-all text-sm">
            <Plus className="w-4 h-4" /> Add Schedule
          </button>
        </div>
      </div>

      {showForm && (
        <div onClick={() => { setShowForm(false); setEditing(null); }} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div onClick={(e) => e.stopPropagation()} className="card-glass rounded-2xl p-6 w-full max-w-md shadow-2xl animate-scale-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{editing ? "Edit Schedule" : "New Recurring Transaction"}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{editing ? "Update recurring schedule" : "Set up an automatic transaction"}</p>
              </div>
              <button onClick={() => { setShowForm(false); setEditing(null); }}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Type</label>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setForm({ ...form, type: "expense" })}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                        form.type === "expense"
                          ? "bg-red-600 text-white shadow-md"
                          : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                      }`}>Expense</button>
                    <button type="button" onClick={() => setForm({ ...form, type: "income" })}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                        form.type === "income"
                          ? "bg-emerald-600 text-white shadow-md"
                          : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                      }`}>Income</button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Amount</label>
                  <input type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="0.00" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Account</label>
                <Select value={form.accountId} onChange={(v) => setForm({ ...form, accountId: v })}
                  options={accounts.map((a) => ({ value: a.id, label: a.name }))}
                  placeholder="Select account" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Category</label>
                <Select value={form.category} onChange={(v) => setForm({ ...form, category: v })}
                  options={categories.map((c) => ({ value: c.name, label: c.name }))}
                  placeholder="Select category" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Description</label>
                <input type="text" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="Rent, Netflix..." />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Frequency</label>
                <Select value={form.frequency} onChange={(v) => setForm({ ...form, frequency: v })}
                  options={[{ value: "weekly", label: "Weekly" }, { value: "monthly", label: "Monthly" }, { value: "yearly", label: "Yearly" }]}
                  placeholder="Select frequency" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Start Date</label>
                  <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">End Date (optional)</label>
                  <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" />
                </div>
              </div>
              <button type="submit"
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-violet-700 shadow-lg shadow-violet-500/20 transition-all">
                {editing ? "Update Schedule" : "Create Schedule"}
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="space-y-3 animate-fade-in">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : items.length > 0 ? (
          items.map((item, i) => (
            <div key={item.id} className={`flex items-center justify-between p-4 card-glass rounded-xl stagger-${Math.min(i + 1, 5)} animate-slide-up group`}>
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  item.type === "income" ? "bg-emerald-100 dark:bg-emerald-900/30" : "bg-red-100 dark:bg-red-900/30"
                }`}>
                  <Calendar className={`w-4 h-4 ${item.type === "income" ? "text-emerald-600" : "text-red-600"}`} />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white text-sm">{item.description}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.category} &middot; {item.account?.name} &middot; Next: {nextDateLabel(item.nextDate, item.frequency)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                <span className={`font-semibold text-sm ${item.type === "income" ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
                  {item.type === "income" ? "+" : "-"}${formatCurrency(item.amount)}
                </span>
                <button onClick={() => openEdit(item)}
                  className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                  aria-label="Edit schedule">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleDelete(item.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                  aria-label="Delete schedule">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        ) : (
          <EmptyState
            icon="recurring"
            title="No recurring transactions"
            description="Add schedules for rent, subscriptions, and more"
            action={{ label: "Add Schedule", onClick: openAdd }}
          />
        )}
      </div>
    </div>
  );
}
