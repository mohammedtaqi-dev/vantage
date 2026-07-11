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

    const grouped = transactions.reduce((acc, t) => {
      const key = `${t.description.toLowerCase().trim()}-${t.category}`;
      if (!acc[key]) acc[key] = [];
      acc[key].push(t);
      return acc;
    }, {} as Record<string, typeof transactions>);

    const subscriptions = Object.values(grouped)
      .filter((txs) => txs.length >= 2)
      .map((txs) => {
        const sorted = txs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        const amounts = [...new Set(sorted.map((t) => t.amount))];
        const avgAmount = sorted.reduce((s, t) => s + t.amount, 0) / sorted.length;
        const dates = sorted.map((t) => new Date(t.date));
        const dayGaps: number[] = [];
        for (let i = 1; i < dates.length; i++) {
          dayGaps.push(Math.round((dates[i - 1].getTime() - dates[i].getTime()) / (1000 * 60 * 60 * 24)));
        }
        const avgGap = dayGaps.length > 0 ? Math.round(dayGaps.reduce((s, g) => s + g, 0) / dayGaps.length) : 0;
        const frequency = avgGap <= 35 ? "monthly" : avgGap <= 45 ? "monthly" : avgGap <= 100 ? "quarterly" : "irregular";

        return {
          id: sorted[0].id,
          description: sorted[0].description,
          category: sorted[0].category,
          amount: Math.round(avgAmount * 100) / 100,
          frequency,
          occurrences: sorted.length,
          lastDate: sorted[0].date,
          accountName: sorted[0].account?.name,
          consistentAmount: amounts.length === 1,
          estimatedYearly: Math.round(avgAmount * (frequency === "monthly" ? 12 : frequency === "quarterly" ? 4 : 6) * 100) / 100,
        };
      })
      .sort((a, b) => b.estimatedYearly - a.estimatedYearly)
      .slice(0, 20);

    return NextResponse.json({
      subscriptions,
      totalEstimatedYearly: subscriptions.reduce((s, sub) => s + sub.estimatedYearly, 0),
      count: subscriptions.length,
    });
  } catch (error) {
    return apiError(error, "Failed to detect subscriptions");
  }
}
