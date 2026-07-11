import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/api-error";

export async function GET() {
  try {
    const transactions = await prisma.transaction.findMany({
      where: {},
    });

    const accounts = await prisma.account.findMany({
      where: {},
    });

    const budgets = await prisma.budget.findMany({
      where: {},
    });

    const goals = await prisma.goal.findMany({
      where: {},
    });

    const totalIncome = transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const totalExpense = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    const totalBalance = accounts.reduce((s, a) => s + a.balance, 0);
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

    const scores: Record<string, { score: number; max: number; label: string; detail: string }> = {};

    scores.savingsRate = {
      score: Math.min(Math.max(Math.round(savingsRate), 0), 100),
      max: 100,
      label: "Savings Rate",
      detail: `${savingsRate.toFixed(1)}% of income saved${savingsRate >= 20 ? " (excellent)" : savingsRate >= 10 ? " (good)" : savingsRate > 0 ? " (could improve)" : " (negative savings)"}`,
    };

    const expenseRatio = totalIncome > 0 ? (totalExpense / totalIncome) * 100 : 100;
    scores.expenseRatio = {
      score: Math.max(100 - Math.round(expenseRatio), 0),
      max: 100,
      label: "Expense Control",
      detail: `${expenseRatio.toFixed(1)}% of income spent${expenseRatio <= 50 ? " (excellent)" : expenseRatio <= 70 ? " (good)" : expenseRatio <= 90 ? " (fair)" : " (high spending)"}`,
    };

    const budgetAdherence = budgets.length > 0
      ? Math.round(budgets.filter((b) => b.spent <= b.amount).length / budgets.length * 100)
      : 100;
    scores.budgetAdherence = {
      score: budgets.length > 0 ? budgetAdherence : 0,
      max: 100,
      label: "Budget Adherence",
      detail: budgets.length > 0
        ? `${budgets.filter((b) => b.spent <= b.amount).length}/${budgets.length} budgets on track (${budgetAdherence}%)`
        : "No budgets set (set some to improve this score)",
    };

    const goalProgress = goals.length > 0
      ? Math.round(goals.reduce((s, g) => s + (g.currentAmount / g.targetAmount) * 100, 0) / goals.length)
      : 0;
    scores.goalProgress = {
      score: goals.length > 0 ? goalProgress : 0,
      max: 100,
      label: "Goal Progress",
      detail: goals.length > 0
        ? `Average ${goalProgress}% toward goals`
        : "No goals set (add goals to improve this score)",
    };

    const hasEmergencyFund = accounts.some((a) => a.balance >= totalExpense * 3);
    const emergencyMonths = totalExpense > 0 ? (totalBalance / totalExpense) : 0;
    scores.emergencyFund = {
      score: Math.min(Math.round((emergencyMonths / 6) * 100), 100),
      max: 100,
      label: "Emergency Fund",
      detail: hasEmergencyFund
        ? `${emergencyMonths.toFixed(1)} months of expenses covered (great!)`
        : `${emergencyMonths.toFixed(1)} months covered (aim for 3-6 months)`,
    };

    const overall = Math.round(
      Object.values(scores).reduce((s, c) => s + c.score, 0) / Object.values(scores).length
    );

    const rating = overall >= 80 ? "Excellent" : overall >= 60 ? "Good" : overall >= 40 ? "Fair" : "Needs Work";

    return NextResponse.json({
      overall,
      rating,
      scores,
      summary: {
        totalIncome,
        totalExpense,
        totalBalance,
        savingsRate,
        transactionsCount: transactions.length,
        accountsCount: accounts.length,
        budgetsCount: budgets.length,
        goalsCount: goals.length,
      },
    });
  } catch (error) {
    return apiError(error, "Failed to calculate health score");
  }
}
