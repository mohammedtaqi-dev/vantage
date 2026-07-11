import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError, badRequest } from "@/lib/api-error";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const ids: string[] = body.ids || [];
    if (ids.length === 0) return badRequest("No transaction IDs provided");

    const transactions = await prisma.transaction.findMany({
      where: { id: { in: ids } },
      include: { splits: true },
    });

    const accountAdjustments: Record<string, number> = {};
    const envelopeAdjustments: Record<string, { category: string; month: number; year: number; amount: number }[]> = {};

    for (const tx of transactions) {
      if (tx.type === "income") {
        accountAdjustments[tx.accountId] = (accountAdjustments[tx.accountId] || 0) - tx.amount;
      } else {
        accountAdjustments[tx.accountId] = (accountAdjustments[tx.accountId] || 0) + tx.amount;

        const splits = tx.splits;
        if (splits.length > 0) {
          for (const sp of splits) {
            const key = `${sp.category}:${tx.date.getMonth() + 1}:${tx.date.getFullYear()}`;
            if (!envelopeAdjustments[key]) envelopeAdjustments[key] = [];
            envelopeAdjustments[key].push({ category: sp.category, month: tx.date.getMonth() + 1, year: tx.date.getFullYear(), amount: sp.amount });
          }
        } else {
          const key = `${tx.category}:${tx.date.getMonth() + 1}:${tx.date.getFullYear()}`;
          if (!envelopeAdjustments[key]) envelopeAdjustments[key] = [];
          envelopeAdjustments[key].push({ category: tx.category, month: tx.date.getMonth() + 1, year: tx.date.getFullYear(), amount: tx.amount });
        }
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.transaction.deleteMany({ where: { id: { in: ids } } });
      for (const [accountId, amount] of Object.entries(accountAdjustments)) {
        await tx.account.update({
          where: { id: accountId },
          data: { balance: { increment: amount } },
        });
      }
      for (const adjustments of Object.values(envelopeAdjustments)) {
        for (const adj of adjustments) {
          await tx.envelope.updateMany({
            where: { category: adj.category, month: adj.month, year: adj.year },
            data: { spent: { decrement: adj.amount } },
          });
        }
      }
    });

    return NextResponse.json({ deleted: ids.length });
  } catch (error) {
    return apiError(error, "Failed to bulk delete transactions");
  }
}
