"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, X, Search, Pencil, Trash2, ArrowUpDown, Download, CheckSquare, Paperclip, SplitSquareVertical } from "lucide-react";
import { useToast } from "@/components/Toast";
import { Select } from "@/components/Select";
import { EmptyState } from "@/components/EmptyState";
import { TableSkeleton } from "@/components/Skeleton";
import { formatCurrency } from "@/lib/format";

interface SplitEntry {
  category: string;
  amount: number;
  description?: string;
}

interface Transaction {
  id: string;
  amount: number;
  type: string;
  category: string;
  description: string;
  date: string;
  accountId: string;
  isRecurring: boolean;
  runningBalance?: number;
  attachment?: string;
  splits?: SplitEntry[];
  account: { name: string; currency: string };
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
  date: new Date().toISOString().split("T")[0],
  attachment: "" as string,
};

const PAGE_SIZE = 50;

function TransactionsPage() {
  const { toast } = useToast();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [form, setForm] = useState(defaultForm);
  const [splits, setSplits] = useState<SplitEntry[]>([]);
  const [showSplits, setShowSplits] = useState(false);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterType, setFilterType] = useState("");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const hasMore = transactions.length < total;
  const allSelected = transactions.length > 0 && selected.size === transactions.length;

  const load = useCallback(async (pageNum = 0, append = false) => {
    if (!append) setLoading(true);
    else setLoadingMore(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (filterCategory) params.set("category", filterCategory);
    if (filterType) params.set("type", filterType);
    params.set("page", String(pageNum));
    params.set("limit", String(PAGE_SIZE));

    const [txRes, accRes, catRes] = await Promise.all([
      fetch(`/api/transactions?${params}`),
      fetch("/api/accounts"),
      fetch("/api/categories"),
    ]);
    const txData = await txRes.json();
    const accData = await accRes.json();
    const catData = await catRes.json();
    if (append) {
      setTransactions((prev) => [...prev, ...(txData.transactions || [])]);
    } else {
      setTransactions(txData.transactions || []);
    }
    setTotal(txData.total || 0);
    setAccounts(accData.accounts || []);
    setCategories(catData.categories || []);
    if (accData.accounts?.length > 0 && !form.accountId) {
      setForm((f) => ({ ...f, accountId: accData.accounts[0].id }));
    }
    if (!append) setLoading(false);
    else setLoadingMore(false);
  }, [search, filterCategory, filterType]);

  const searchParams = useSearchParams();
  useEffect(() => {
    if (searchParams?.get("add") === "1") {
      openAddForm();
    }
  }, [searchParams]);

  useEffect(() => {
    const saved = sessionStorage.getItem("vantage-tx-filters");
    if (saved) {
      const f = JSON.parse(saved);
      if (f.search) setSearch(f.search);
      if (f.category) setFilterCategory(f.category);
      if (f.type) setFilterType(f.type);
    }
  }, []);

  useEffect(() => {
    sessionStorage.setItem("vantage-tx-filters", JSON.stringify({ search, category: filterCategory, type: filterType }));
  }, [search, filterCategory, filterType]);

  useEffect(() => { load(0); }, [load]);

  async function handleBulkDelete() {
    if (selected.size === 0) return;
    if (!confirm(`Delete ${selected.size} transaction${selected.size > 1 ? "s" : ""}?`)) return;
    const res = await fetch("/api/transactions/bulk-delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: [...selected] }),
    });
    if (res.ok) {
      toast(`${selected.size} deleted`);
      setSelected(new Set());
      setPage(0);
      load(0);
    } else {
      toast("Failed to delete", "error");
    }
  }

  function loadMore() {
    const nextPage = page + 1;
    setPage(nextPage);
    load(nextPage, true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const url = editing ? `/api/transactions/${editing.id}` : "/api/transactions";
    const method = editing ? "PUT" : "POST";

    const body: Record<string, unknown> = { ...form, amount: parseFloat(form.amount) };
    if (showSplits && splits.length > 0) {
      body.splits = splits;
      body.amount = splits.reduce((s, sp) => s + sp.amount, 0);
    }
    if (!form.attachment) body.attachment = null;

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      setShowForm(false);
      setEditing(null);
      setForm(defaultForm);
      setSplits([]);
      setShowSplits(false);
      setPage(0);
      const data = await res.json();
      toast(editing ? "Transaction updated" : "Transaction added");
      load(0);
    } else {
      toast("Something went wrong", "error");
    }
  }

  async function handleDelete(id: string) {
    const tx = transactions.find((t) => t.id === id);
    if (!tx) return;
    if (!confirm("Delete this transaction?")) return;
    const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Transaction deleted", "success", { label: "Undo", onClick: async () => {
        const restore = await fetch("/api/transactions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            accountId: tx.accountId,
            amount: tx.amount,
            type: tx.type,
            category: tx.category,
            description: tx.description,
            date: tx.date.split("T")[0],
          }),
        });
        if (restore.ok) {
          toast("Transaction restored");
          setPage(0);
          load(0);
        }
      }});
      setPage(0);
      load(0);
    } else {
      toast("Failed to delete", "error");
    }
  }

  function handleEdit(tx: Transaction) {
    setEditing(tx);
    setForm({
      accountId: tx.accountId,
      amount: tx.amount.toString(),
      type: tx.type as typeof defaultForm.type,
      category: tx.category === "Split" ? (tx.splits?.[0]?.category || "Other") : tx.category,
      description: tx.description,
      date: tx.date.split("T")[0],
      attachment: tx.attachment || "",
    });
    if (tx.splits && tx.splits.length > 0) {
      setSplits(tx.splits);
      setShowSplits(true);
    } else {
      setSplits([]);
      setShowSplits(false);
    }
    setShowForm(true);
  }

  function openAddForm() {
    setEditing(null);
    setForm({ ...defaultForm, accountId: accounts[0]?.id || "" });
    setSplits([]);
    setShowSplits(false);
    setShowForm(true);
  }

  function handleFileDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm({ ...form, attachment: reader.result as string });
    };
    reader.readAsDataURL(file);
  }

  function addSplit() {
    setSplits([...splits, { category: categories[0]?.name || "Other", amount: 0, description: "" }]);
  }

  function updateSplit(i: number, field: keyof SplitEntry, value: string | number) {
    const next = [...splits];
    (next[i] as unknown as Record<string, unknown>)[field] = value;
    setSplits(next);
  }

  function removeSplit(i: number) {
    setSplits(splits.filter((_, idx) => idx !== i));
  }

  const allCategories = [...new Set(transactions.map((t) => t.category))];
  const totalIncome = transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gradient">Transactions</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{total} transactions</p>
        </div>
        <div className="flex gap-2">
          <a href="/api/transactions/export"
            className="btn-press flex items-center justify-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 rounded-xl font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-all text-sm shadow-sm">
            <Download className="w-4 h-4" /> Export
          </a>
          <button data-tour="add-button" onClick={openAddForm}
            className="btn-press flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-violet-700 shadow-lg shadow-violet-500/20 transition-all text-sm">
            <Plus className="w-4 h-4" /> Add Transaction
          </button>
        </div>
      </div>

      <div data-tour="page-content" className="grid grid-cols-2 sm:grid-cols-3 gap-3 animate-slide-up stagger-1">
        <div className="card-glass rounded-xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-medium">Income</p>
          <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-1">{formatCurrency(totalIncome)}</p>
        </div>
        <div className="card-glass rounded-xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-medium">Expenses</p>
          <p className="text-lg font-bold text-red-600 dark:text-red-400 mt-1">{formatCurrency(totalExpense)}</p>
        </div>
        <div className="card-glass rounded-xl p-4 col-span-2 sm:col-span-1">
          <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-medium">Net</p>
          <p className={`text-lg font-bold mt-1 ${totalIncome - totalExpense >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
            {formatCurrency(totalIncome - totalExpense)}
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 animate-slide-up stagger-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            placeholder="Search transactions..."
            className="w-full pl-9 pr-3 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all" />
        </div>
        <Select value={filterCategory} onChange={(v) => { setFilterCategory(v); setPage(0); }}
          options={[{ value: "", label: "All Categories" }, ...allCategories.map((c) => ({ value: c, label: c }))]}
          placeholder="All Categories"
          className="min-w-[150px]" />
        <Select value={filterType} onChange={(v) => { setFilterType(v); setPage(0); }}
          options={[{ value: "", label: "All Types" }, { value: "income", label: "Income" }, { value: "expense", label: "Expense" }]}
          placeholder="All Types"
          className="min-w-[130px]" />
      </div>

      {selected.size > 0 && (
        <div className="flex items-center justify-between animate-fade-in">
          <span className="text-sm text-slate-600 dark:text-slate-400">{selected.size} selected</span>
          <div className="flex gap-2">
            <button onClick={() => setSelected(new Set())}
              className="px-3 py-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
              Clear
            </button>
            <button onClick={handleBulkDelete}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-all shadow-md">
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          </div>
        </div>
      )}

      {showForm && (
        <div onClick={() => { setShowForm(false); setEditing(null); }} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div onClick={(e) => e.stopPropagation()} className="card-glass rounded-2xl p-6 w-full max-w-md shadow-2xl animate-scale-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {editing ? "Edit Transaction" : "New Transaction"}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  {editing ? "Update the transaction details" : "Add a new transaction"}
                </p>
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

              {!editing && (
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleFileDrop}
                  className={`border-2 border-dashed rounded-lg p-3 text-center text-xs transition-all ${
                    form.attachment
                      ? "border-blue-400 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300"
                      : "border-slate-300 dark:border-slate-600 text-slate-400 dark:text-slate-500 hover:border-blue-400"
                  }`}
                >
                  {form.attachment ? (
                    <div className="flex items-center justify-center gap-2">
                      <Paperclip className="w-4 h-4" />
                      <span>Receipt attached</span>
                      <button type="button" onClick={() => setForm({ ...form, attachment: "" })} className="text-red-500 hover:text-red-700">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <span>Drop a receipt image here</span>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Account</label>
                <Select value={form.accountId} onChange={(v) => setForm({ ...form, accountId: v })}
                  options={accounts.map((a) => ({ value: a.id, label: a.name }))}
                  placeholder="Select account" />
              </div>

              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Category</label>
                {form.type === "expense" && !editing && (
                  <button type="button" onClick={() => setShowSplits(!showSplits)}
                    className={`text-xs flex items-center gap-1 px-2 py-1 rounded-lg transition-all ${
                      showSplits ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300" : "text-slate-400 hover:text-slate-600"
                    }`}>
                    <SplitSquareVertical className="w-3 h-3" /> Split
                  </button>
                )}
              </div>

              {showSplits ? (
                <div className="space-y-2">
                  {splits.map((sp, i) => (
                    <div key={i} className="flex gap-2 items-start">
                      <div className="flex-1">
                        <Select value={sp.category} onChange={(v) => updateSplit(i, "category", v)}
                          options={categories.map((c) => ({ value: c.name, label: c.name }))}
                          placeholder="Category"
                          triggerClassName="text-xs py-1.5" />
                      </div>
                      <div className="w-24">
                        <input type="number" step="0.01" value={sp.amount || ""} onChange={(e) => updateSplit(i, "amount", parseFloat(e.target.value) || 0)}
                          className="w-full px-2 py-1.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-xs outline-none" placeholder="0.00" />
                      </div>
                      <button type="button" onClick={() => removeSplit(i)}
                        className="p-1.5 text-red-400 hover:text-red-600 mt-0.5">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <button type="button" onClick={addSplit}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                    <Plus className="w-3 h-3" /> Add line
                  </button>
                  <p className="text-[10px] text-slate-400">
                    Total: {formatCurrency(splits.reduce((s, sp) => s + sp.amount, 0))}
                  </p>
                </div>
              ) : (
                <div>
                  <Select value={form.category} onChange={(v) => setForm({ ...form, category: v })}
                    options={categories.map((c) => ({ value: c.name, label: c.name }))}
                    placeholder="Select category" />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Description</label>
                <input type="text" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="Coffee, groceries..." />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Date</label>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>
              <button type="submit"
                className="btn-press w-full py-3 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-violet-700 shadow-lg shadow-violet-500/20 transition-all">
                {editing ? "Update Transaction" : "Add Transaction"}
              </button>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <TableSkeleton />
      ) : transactions.length > 0 ? (
        <div className="card-glass rounded-xl overflow-hidden animate-fade-in">
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {transactions.map((tx, i) => (
              <div key={tx.id} className={`flex items-center justify-between p-4 row-hover group animate-fade-in stagger-${Math.min(i + 1, 5)}`}>
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <input type="checkbox" checked={selected.has(tx.id)} onChange={() => {
                    const next = new Set(selected);
                    if (next.has(tx.id)) next.delete(tx.id); else next.add(tx.id);
                    setSelected(next);
                  }}
                    className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500/20" />
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    tx.type === "income" ? "bg-emerald-100 dark:bg-emerald-900/30" : "bg-red-100 dark:bg-red-900/30"
                  }`}>
                    {tx.type === "income" ? (
                      <ArrowUpDown className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <ArrowUpDown className="w-4 h-4 text-red-600 dark:text-red-400 rotate-180" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
                      {tx.description}
                      {tx.attachment && <Paperclip className="w-3 h-3 text-slate-400" />}
                      {tx.splits && tx.splits.length > 0 && (
                        <span className="text-[10px] font-medium text-blue-500 bg-blue-100 dark:bg-blue-900/30 px-1.5 py-0.5 rounded-full">Split</span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {tx.category} &middot; {new Date(tx.date).toLocaleDateString()} &middot; {tx.account?.name}
                    </p>
                    {tx.splits && tx.splits.length > 0 && (
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                        {tx.splits.map((s) => `${s.category}: ${formatCurrency(s.amount)}`).join(", ")}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0 ml-2">
                  {tx.runningBalance !== undefined && (
                    <span className="text-xs text-slate-400 dark:text-slate-500 font-mono hidden sm:inline">
                      {formatCurrency(tx.runningBalance, tx.account?.currency)}
                    </span>
                  )}
                  <span className={`font-semibold text-sm ${tx.type === "income" ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
                    {tx.type === "income" ? "+" : "-"}{formatCurrency(tx.amount, tx.account?.currency)}
                  </span>
                  <button onClick={() => handleEdit(tx)}
                    className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(tx.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <EmptyState
          icon={search || filterCategory || filterType ? "search" : "transactions"}
          title={search || filterCategory || filterType ? "No matching transactions" : "No transactions yet"}
          description={search || filterCategory || filterType ? "Try different search terms or filters" : "Record your first transaction to start tracking your spending."}
          {...(!search && !filterCategory && !filterType ? { action: { label: "Add Transaction", onClick: openAddForm } } : {})}
        />
      )}

      {hasMore && (
        <div className="flex justify-center pt-2">
          <button onClick={loadMore} disabled={loadingMore}
            className="px-6 py-2.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 rounded-xl font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-all text-sm shadow-sm disabled:opacity-50">
            {loadingMore ? "Loading..." : `Load More (${transactions.length}/${total})`}
          </button>
        </div>
      )}

      <button onClick={openAddForm}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-2xl shadow-xl shadow-violet-500/30 hover:shadow-violet-500/50 hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center lg:hidden btn-press">
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
}

export default function WrappedTransactionsPage() {
  return (
    <Suspense>
      <TransactionsPage />
    </Suspense>
  );
}
