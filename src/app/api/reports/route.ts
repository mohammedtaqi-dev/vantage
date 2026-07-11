import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError } from "@/lib/api-error";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const from = searchParams.get("from") || new Date(0).toISOString();
    const to = searchParams.get("to") || new Date().toISOString();

    const transactions = await prisma.transaction.findMany({
      where: {
        date: {
          gte: new Date(from),
          lte: new Date(to),
        },
      },
      include: { account: { select: { name: true } } },
      orderBy: { date: "asc" },
    });

    const totalIncome = transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const totalExpense = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);

    const categoryMap: Record<string, number> = {};
    for (const t of transactions) {
      if (t.type === "expense") {
        categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
      }
    }
    const categoryBreakdown = Object.entries(categoryMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    const monthlyMap: Record<string, { income: number; expense: number }> = {};
    for (const t of transactions) {
      const key = `${t.date.getFullYear()}-${String(t.date.getMonth() + 1).padStart(2, "0")}`;
      if (!monthlyMap[key]) monthlyMap[key] = { income: 0, expense: 0 };
      if (t.type === "income") monthlyMap[key].income += t.amount;
      else monthlyMap[key].expense += t.amount;
    }
    const monthlyTrend = Object.entries(monthlyMap)
      .map(([month, data]) => ({ month, ...data }))
      .sort((a, b) => a.month.localeCompare(b.month));

    return NextResponse.json({
      totalIncome,
      totalExpense,
      netSavings: totalIncome - totalExpense,
      transactionCount: transactions.length,
      categoryBreakdown,
      monthlyTrend,
      recentTransactions: transactions.slice(-10).reverse(),
    });
  } catch (error) {
    return apiError(error, "Failed to generate report");
  }
}
