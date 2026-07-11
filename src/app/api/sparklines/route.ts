import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError } from "@/lib/api-error";

export async function GET() {
  try {
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const transactions = await prisma.transaction.findMany({
      where: {
        date: { gte: sixMonthsAgo },
      },
      orderBy: { date: "asc" },
    });

    const months: Record<string, { income: number; expense: number }> = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.toISOString().slice(0, 7);
      months[key] = { income: 0, expense: 0 };
    }

    for (const tx of transactions) {
      const key = new Date(tx.date).toISOString().slice(0, 7);
      if (months[key]) {
        if (tx.type === "income") months[key].income += tx.amount;
        else months[key].expense += tx.amount;
      }
    }

    return NextResponse.json({ months: Object.entries(months).map(([month, data]) => ({ month, ...data })) });
  } catch (error) {
    return apiError(error, "Failed to fetch sparklines");
  }
}
