import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/api-error";

export async function GET() {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { type: "expense" },
      orderBy: { date: "desc" },
      include: { account: { select: { name: true } } },
    });

    const categoryStats = transactions.reduce((acc, t) => {
      if (!acc[t.category]) acc[t.category] = { amounts: [], total: 0, count: 0 };
      acc[t.category].amounts.push(t.amount);
      acc[t.category].total += t.amount;
      acc[t.category].count++;
      return acc;
    }, {} as Record<string, { amounts: number[]; total: number; count: number }>);

    const anomalies = transactions
      .filter((t) => {
        const stats = categoryStats[t.category];
        if (!stats || stats.count < 2) return false;
        const avg = stats.total / stats.count;
        const deviation = Math.abs(t.amount - avg);
        return deviation > avg * 1.5 && t.amount > 20;
      })
      .map((t) => {
        const stats = categoryStats[t.category];
        const avg = stats.total / stats.count;
        return {
          id: t.id,
          description: t.description,
          amount: t.amount,
          category: t.category,
          date: t.date,
          accountName: t.account?.name,
          averageAmount: Math.round(avg * 100) / 100,
          deviation: Math.round(((t.amount - avg) / avg) * 100),
          severity: t.amount > avg * 3 ? "high" : t.amount > avg * 2 ? "medium" : "low",
        };
      })
      .sort((a, b) => b.deviation - a.deviation)
      .slice(0, 20);

    return NextResponse.json({ anomalies });
  } catch (error) {
    return apiError(error, "Failed to fetch anomalies");
  }
}
