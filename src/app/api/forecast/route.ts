import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/api-error";

export async function GET() {
  try {
    const transactions = await prisma.transaction.findMany({
      where: {},
      orderBy: { date: "asc" },
    });

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthlyData: Record<string, { income: number; expense: number }> = {};
    transactions.forEach((t) => {
      const d = new Date(t.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (!monthlyData[key]) monthlyData[key] = { income: 0, expense: 0 };
      if (t.type === "income") monthlyData[key].income += t.amount;
      else monthlyData[key].expense += t.amount;
    });

    const sortedMonths = Object.keys(monthlyData).sort();
    const recentMonths = sortedMonths.slice(-6);

    const incomeValues = recentMonths.map((m) => monthlyData[m].income);
    const expenseValues = recentMonths.map((m) => monthlyData[m].expense);

    function predictNext(values: number[]): number {
      if (values.length === 0) return 0;
      if (values.length === 1) return values[0];
      const avg = values.reduce((s, v) => s + v, 0) / values.length;
      const weights = values.map((_, i) => (i + 1) / values.length);
      const weightedAvg = values.reduce((s, v, i) => s + v * weights[i], 0) / weights.reduce((s, w) => s + w, 0);
      return Math.round((avg + weightedAvg) / 2 * 100) / 100;
    }

    const predictedIncome = predictNext(incomeValues);
    const predictedExpense = predictNext(expenseValues);

    const categoryData = transactions
      .filter((t) => t.type === "expense")
      .reduce((acc, t) => {
        if (!acc[t.category]) acc[t.category] = [];
        acc[t.category].push(t.amount);
        return acc;
      }, {} as Record<string, number[]>);

    const predictedByCategory = Object.entries(categoryData).map(([category, amounts]) => {
      const avg = amounts.reduce((s, a) => s + a, 0) / amounts.length;
      const monthlyCount = amounts.length / Math.max(recentMonths.length, 1);
      return {
        category,
        averageMonthly: Math.round(avg * monthlyCount * 100) / 100,
        predicted: Math.round(predictNext(amounts) * monthlyCount * 100) / 100,
      };
    });

    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const nextMonthName = nextMonth.toLocaleString("default", { month: "long" });

    return NextResponse.json({
      nextMonth: nextMonthName,
      nextYear: nextMonth.getFullYear(),
      predictedIncome,
      predictedExpense,
      predictedSavings: Math.round((predictedIncome - predictedExpense) * 100) / 100,
      confidence: recentMonths.length >= 3 ? "high" : recentMonths.length >= 1 ? "medium" : "low",
      monthlyHistory: recentMonths.map((m) => ({
        month: m,
        income: Math.round(monthlyData[m].income * 100) / 100,
        expense: Math.round(monthlyData[m].expense * 100) / 100,
      })),
      predictedByCategory,
    });
  } catch (error) {
    return apiError(error, "Failed to generate forecast");
  }
}
