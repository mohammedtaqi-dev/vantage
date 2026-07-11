"use client";

import { useState, useEffect } from "react";
import { Plus, X, Trash2, ToggleLeft, ToggleRight, Pencil } from "lucide-react";
import { useToast } from "@/components/Toast";
import { EmptyState } from "@/components/EmptyState";
import { Select } from "@/components/Select";

interface Rule {
  id: string;
  priority: number;
  conditionField: string;
  conditionOperator: string;
  conditionValue: string;
  category: string;
  isActive: boolean;
  createdAt: string;
}

const operators = [
  { value: "contains", label: "Contains" },
  { value: "equals", label: "Equals" },
  { value: "starts_with", label: "Starts with" },
  { value: "ends_with", label: "Ends with" },
  { value: "greater_than", label: "Greater than" },
  { value: "less_than", label: "Less than" },
];

const fields = [
  { value: "description", label: "Description" },
  { value: "amount", label: "Amount" },
];

function defaultForm(categories: string[]) {
  return { priority: 0, conditionField: "description", conditionOperator: "contains", conditionValue: "", category: categories[0] || "Other" };
}

export default function RulesPage() {
  const { toast } = useToast();
  const [rules, setRules] = useState<Rule[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Rule | null>(null);
  const [form, setForm] = useState(defaultForm([]));
  const [loading, setLoading] = useState(true);

  async function load() {
    const [rRes, cRes] = await Promise.all([
      fetch("/api/categorization-rules"),
      fetch("/api/categories"),
    ]);
    const rData = await rRes.json();
    const cData = await cRes.json();
    setRules(rData.rules || []);
    const names = (cData.categories || []).map((c: { name: string }) => c.name);
    setCategories(names);
    if (names.length > 0 && !form.category) {
      setForm((f) => ({ ...f, category: names[0] }));
    }
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const url = editing ? `/api/categorization-rules/${editing.id}` : "/api/categorization-rules";
    const method = editing ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, priority: Number(form.priority) }),
    });

    if (res.ok) {
      setShowForm(false);
      setEditing(null);
      setForm(defaultForm(categories));
      toast(editing ? "Rule updated" : "Rule created");
      load();
    } else {
      toast("Something went wrong", "error");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this rule?")) return;
    const res = await fetch(`/api/categorization-rules/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Rule deleted");
      load();
    } else {
      toast("Failed to delete", "error");
    }
  }

  async function toggleActive(rule: Rule) {
    await fetch(`/api/categorization-rules/${rule.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...rule, isActive: !rule.isActive }),
    });
    load();
  }

  function openEdit(rule: Rule) {
    setEditing(rule);
    setForm({
      priority: rule.priority,
      conditionField: rule.conditionField,
      conditionOperator: rule.conditionOperator,
      conditionValue: rule.conditionValue,
      category: rule.category,
    });
    setShowForm(true);
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between animate-fade-in">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gradient">Categorization Rules</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Auto-categorize transactions when they match conditions
          </p>
        </div>
        <button onClick={() => { setEditing(null); setForm(defaultForm(categories)); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-violet-700 shadow-lg shadow-violet-500/20 transition-all text-sm">
          <Plus className="w-4 h-4" /> Add Rule
        </button>
      </div>

      {showForm && (
        <div onClick={() => { setShowForm(false); setEditing(null); }} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div onClick={(e) => e.stopPropagation()} className="card-glass rounded-2xl p-6 w-full max-w-md shadow-2xl animate-scale-in">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {editing ? "Edit Rule" : "New Rule"}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  {editing ? "Update the rule conditions" : "Define when to auto-categorize"}
                </p>
              </div>
              <button onClick={() => { setShowForm(false); setEditing(null); }}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors" aria-label="Close">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Field</label>
                  <Select value={form.conditionField} onChange={(v) => setForm({ ...form, conditionField: v })}
                    options={fields.map((f) => ({ value: f.value, label: f.label }))}
                    placeholder="Select field" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Operator</label>
                  <Select value={form.conditionOperator} onChange={(v) => setForm({ ...form, conditionOperator: v })}
                    options={operators.map((o) => ({ value: o.value, label: o.label }))}
                    placeholder="Select operator" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Value</label>
                <input type="text" value={form.conditionValue} onChange={(e) => setForm({ ...form, conditionValue: e.target.value })} required
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
                  placeholder={form.conditionField === "amount" ? "100" : "uber, starbucks..."} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Assign Category</label>
                  <Select value={form.category} onChange={(v) => setForm({ ...form, category: v })}
                    options={categories.map((c) => ({ value: c, label: c }))}
                    placeholder="Select category" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Priority</label>
                  <input type="number" value={form.priority} onChange={(e) => setForm({ ...form, priority: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
                    placeholder="0" />
                </div>
              </div>
              <button type="submit"
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-violet-700 shadow-lg shadow-violet-500/20 transition-all">
                {editing ? "Update Rule" : "Create Rule"}
              </button>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-16 animate-shimmer rounded-xl" />
          ))}
        </div>
      ) : rules.length > 0 ? (
        <div className="space-y-2 animate-fade-in">
          {rules.map((rule, i) => (
            <div key={rule.id} className={`flex items-center justify-between p-4 card-glass rounded-xl stagger-${Math.min(i + 1, 5)} animate-slide-up group ${!rule.isActive ? "opacity-50" : ""}`}>
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${rule.isActive ? "bg-blue-100 dark:bg-blue-900/30" : "bg-slate-100 dark:bg-slate-700"}`}>
                  <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{rule.priority}</span>
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white text-sm">
                    <span className="capitalize">{rule.conditionField}</span>{" "}
                    <span className="text-blue-600 dark:text-blue-400">
                      {operators.find((o) => o.value === rule.conditionOperator)?.label || rule.conditionOperator}
                    </span>{" "}
                    &ldquo;{rule.conditionValue}&rdquo;
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Assigns <span className="font-medium text-emerald-600 dark:text-emerald-400">{rule.category}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                <button onClick={() => toggleActive(rule)}
                  className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
                  aria-label={rule.isActive ? "Deactivate rule" : "Activate rule"}>
                  {rule.isActive ? <ToggleRight className="w-4 h-4 text-blue-600" /> : <ToggleLeft className="w-4 h-4" />}
                </button>
                <button onClick={() => openEdit(rule)}
                  className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                  aria-label="Edit rule">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleDelete(rule.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                  aria-label="Delete rule">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="categories"
          title="No rules yet"
          description="Create rules to auto-categorize transactions. For example: if description contains 'uber' → Transportation."
          action={{ label: "Add Rule", onClick: () => { setEditing(null); setForm(defaultForm(categories)); setShowForm(true); } }}
        />
      )}
    </div>
  );
}
