import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError } from "@/lib/api-error";

export async function GET() {
  try {
    const [accounts, transactions, budgets, envelopes, goals, categories, categorizationRules, recurringTransactions] =
      await Promise.all([
        prisma.account.findMany(),
        prisma.transaction.findMany({ include: { splits: true } }),
        prisma.budget.findMany(),
        prisma.envelope.findMany(),
        prisma.goal.findMany(),
        prisma.category.findMany(),
        prisma.categorizationRule.findMany(),
        prisma.recurringTransaction.findMany(),
      ]);

    return NextResponse.json({
      exportedAt: new Date().toISOString(),
      version: 1,
      data: { accounts, transactions, budgets, envelopes, goals, categories, categorizationRules, recurringTransactions },
    });
  } catch (error) {
    return apiError(error, "Failed to export data");
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { data } = body;
    if (!data) {
      return NextResponse.json({ error: "No data provided" }, { status: 400 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.splitEntry.deleteMany();
      await tx.transaction.deleteMany();
      await tx.recurringTransaction.deleteMany();
      await tx.budget.deleteMany();
      await tx.envelope.deleteMany();
      await tx.categorizationRule.deleteMany();
      await tx.goal.deleteMany();
      await tx.category.deleteMany();
      await tx.account.deleteMany();

      if (data.accounts?.length) {
        await tx.account.createMany({ data: data.accounts });
      }
      if (data.categories?.length) {
        await tx.category.createMany({ data: data.categories });
      }
      if (data.transactions?.length) {
        await tx.transaction.createMany({ data: data.transactions.map((t: any) => { const { splits, ...rest } = t; return rest; }) });
      }
      if (data.transactions?.length) {
        const allSplits = data.transactions.flatMap((t: any) => t.splits || []);
        if (allSplits.length) {
          await tx.splitEntry.createMany({ data: allSplits });
        }
      }
      if (data.budgets?.length) {
        await tx.budget.createMany({ data: data.budgets });
      }
      if (data.envelopes?.length) {
        await tx.envelope.createMany({ data: data.envelopes });
      }
      if (data.goals?.length) {
        await tx.goal.createMany({ data: data.goals });
      }
      if (data.categorizationRules?.length) {
        await tx.categorizationRule.createMany({ data: data.categorizationRules });
      }
      if (data.recurringTransactions?.length) {
        await tx.recurringTransaction.createMany({ data: data.recurringTransactions });
      }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error, "Failed to import data");
  }
}
