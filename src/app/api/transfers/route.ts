import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError, badRequest } from "@/lib/api-error";

async function getRate(from: string, to: string): Promise<number> {
  if (from === to) return 1;
  const res = await fetch(`https://api.frankfurter.app/latest?base=${from}&symbols=${to}`);
  if (!res.ok) throw new Error("Failed to fetch exchange rate");
  const json = await res.json();
  return json.rates[to] || 1;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { fromAccountId, toAccountId, amount, description, date } = body;

    if (!fromAccountId || !toAccountId || !amount || amount <= 0) {
      return badRequest("Missing or invalid transfer fields");
    }

    if (fromAccountId === toAccountId) {
      return NextResponse.json({ error: "Cannot transfer to the same account" }, { status: 400 });
    }

    const [fromAccount, toAccount] = await Promise.all([
      prisma.account.findUnique({ where: { id: fromAccountId } }),
      prisma.account.findUnique({ where: { id: toAccountId } }),
    ]);

    if (!fromAccount || !toAccount) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    const rate = await getRate(fromAccount.currency, toAccount.currency);
    const convertedAmount = Math.round(amount * rate * 100) / 100;

    const txDate = new Date(date);
    const txDescription = description || `Transfer to ${toAccount.name}`;

    const [expense, income] = await prisma.$transaction(async (tx) => {
      const e = await tx.transaction.create({
        data: {
          accountId: fromAccountId,
          amount,
          type: "expense",
          category: "Transfer",
          description: txDescription,
          date: txDate,
        },
      });
      const i = await tx.transaction.create({
        data: {
          accountId: toAccountId,
          amount: convertedAmount,
          type: "income",
          category: "Transfer",
          description: `Transfer from ${fromAccount.name}${rate !== 1 ? ` (rate: ${rate.toFixed(4)})` : ""}`,
          date: txDate,
        },
      });
      await tx.account.update({
        where: { id: fromAccountId },
        data: { balance: { decrement: amount } },
      });
      await tx.account.update({
        where: { id: toAccountId },
        data: { balance: { increment: convertedAmount } },
      });
      return [e, i];
    });

    return NextResponse.json({ expense, income }, { status: 201 });
  } catch (error) {
    return apiError(error, "Transfer failed");
  }
}
