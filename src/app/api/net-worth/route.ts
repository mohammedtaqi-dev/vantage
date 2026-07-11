import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError } from "@/lib/api-error";

export async function GET() {
  try {
    const [accounts, transactions] = await Promise.all([
      prisma.account.findMany(),
      prisma.transaction.findMany({
        where: {},
        orderBy: { date: "asc" },
      }),
    ]);

    const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);

    const monthlyData: Record<string, { income: number; expense: number }> = {};

    for (const tx of transactions) {
      const monthKey = new Date(tx.date).toISOString().slice(0, 7);
      if (!monthlyData[monthKey]) monthlyData[monthKey] = { income: 0, expense: 0 };
      if (tx.type === "income") {
        monthlyData[monthKey].income += tx.amount;
      } else {
        monthlyData[monthKey].expense += tx.amount;
      }
    }

    const months = Object.keys(monthlyData).sort();
    const netWorthData: { month: string; netWorth: number }[] = [];

    // Walk backwards: start from current total balance, subtract each month's net change
    let runningNetWorth = totalBalance;
    for (let i = months.length - 1; i >= 0; i--) {
      const month = months[i];
      const netChange = monthlyData[month].income - monthlyData[month].expense;
      netWorthData.unshift({
        month,
        netWorth: Math.round(runningNetWorth * 100) / 100,
      });
      runningNetWorth -= netChange;
    }

    // If there are no transactions yet, show current balance as a single point
    if (months.length === 0) {
      const now = new Date();
      const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
      netWorthData.push({
        month: currentMonth,
        netWorth: Math.round(totalBalance * 100) / 100,
      });
    }

    return NextResponse.json({ netWorth: netWorthData });
  } catch (error) {
    return apiError(error, "Failed to fetch net worth");
  }
}
