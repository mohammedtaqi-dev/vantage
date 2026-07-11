"use client";

import { useState, useEffect } from "react";
import { Plus, X, Target, Pencil, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { useToast } from "@/components/Toast";
import { formatCurrency } from "@/lib/format";

interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string | null;
}

const defaultForm = { name: "", targetAmount: "", currentAmount: "", deadline: "" };

export default function GoalsPage() {
  const { toast } = useToast();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const [form, setForm] = useState(defaultForm);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function loadGoals() {
    const res = await fetch("/api/goals");
    const data = await res.json();
    setGoals(data.goals || []);
  }

  useEffect(() => { loadGoals(); }, []);

  function openEdit(goal: Goal) {
    setEditing(goal);
    setForm({
      name: goal.name,
      targetAmount: String(goal.targetAmount),
      currentAmount: String(goal.currentAmount),
      deadline: goal.deadline ? goal.deadline.split("T")[0] : "",
    });
    setShowForm(true);
  }

  function openAdd() {
    setEditing(null);
    setForm(defaultForm);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const url = editing ? `/api/goals/${editing.id}` : "/api/goals";
    const method = editing ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        targetAmount: parseFloat(form.targetAmount),
        currentAmount: parseFloat(form.currentAmount) || 0,
        deadline: form.deadline || null,
      }),
    });
    if (res.ok) {
      toast(editing ? "Goal updated" : "Goal created");
      setShowForm(false);
      setEditing(null);
      setForm(defaultForm);
      loadGoals();
    } else {
      toast("Failed to save goal", "error");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this goal?")) return;
    setDeleting(id);
    const res = await fetch(`/api/goals/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Goal deleted");
      loadGoals();
    } else {
      toast("Failed to delete", "error");
    }
    setDeleting(null);
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl sm:text-2xl font-bold text-gradient">Financial Goals</h1>
        <button onClick={openAdd}
          className="btn-press flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-violet-700 shadow-lg shadow-violet-500/20 transition-all text-sm">
          <Plus className="w-4 h-4" /> Add Goal
        </button>
      </div>

      {showForm && (
        <div onClick={() => { setShowForm(false); setEditing(null); }} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div onClick={(e) => e.stopPropagation()} className="card-glass rounded-2xl p-6 w-full max-w-md shadow-2xl animate-scale-in">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{editing ? "Edit Goal" : "New Goal"}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{editing ? "Update your goal" : "Define a financial goal to work toward"}</p>
              </div>
              <button onClick={() => { setShowForm(false); setEditing(null); }}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Goal Name</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="Emergency Fund" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Target Amount</label>
                <input type="number" step="0.01" value={form.targetAmount} onChange={(e) => setForm({ ...form, targetAmount: e.target.value })} required
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Current Amount</label>
                <input type="number" step="0.01" value={form.currentAmount} onChange={(e) => setForm({ ...form, currentAmount: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Deadline</label>
                <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>
              <button type="submit"
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-violet-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-violet-700 shadow-lg shadow-violet-500/20 transition-all btn-press">
                {editing ? "Update Goal" : "Create Goal"}
              </button>
            </form>
          </div>
        </div>
      )}

      {goals.length > 0 ? (
        <div data-tour="page-content" className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {goals.map((goal) => {
            const pct = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
            return (
              <div key={goal.id} className="card-glass rounded-xl p-4 sm:p-6 group">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                      <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-white">{goal.name}</h3>
                      {goal.deadline && <p className="text-xs text-slate-500 dark:text-slate-400">Due {new Date(goal.deadline).toLocaleDateString()}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    <button onClick={() => openEdit(goal)}
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(goal.id)} disabled={deleting === goal.id}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Progress</span>
                  <span className="text-xs sm:text-sm font-medium text-slate-900 dark:text-white">
                    ${formatCurrency(goal.currentAmount)} / ${formatCurrency(goal.targetAmount)}
                  </span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3">
                  <div className="h-3 rounded-full bg-gradient-to-r from-blue-500 to-green-500 transition-all"
                    style={{ width: `${Math.min(pct, 100)}%` }} />
                </div>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{pct.toFixed(0)}% complete</p>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState icon="goals" title="No goals yet" description="Set savings goals and track your progress over time." action={{ label: "Add Goal", onClick: openAdd }} />
      )}
    </div>
  );
}
