import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError, badRequest } from "@/lib/api-error";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const month = searchParams.get("month");
    const year = searchParams.get("year");
    const search = searchParams.get("search")?.toLowerCase();
    const category = searchParams.get("category");
    const type = searchParams.get("type");
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const page = parseInt(searchParams.get("page") || "0");
    const limit = parseInt(searchParams.get("limit") || "50");

    const where: Record<string, unknown> = {};

    if (month && year) {
      where.date = {
        gte: new Date(Number(year), Number(month) - 1, 1),
        lt: new Date(Number(year), Number(month), 1),
      };
    }

    if (search) {
      where.OR = [
        { description: { contains: search } },
        { category: { contains: search } },
      ];
    }

    if (category) {
      where.category = category;
    }

    if (type) {
      where.type = type;
    }

    if (from || to) {
      const dateFilter: Record<string, Date> = {};
      if (from) dateFilter.gte = new Date(from);
      if (to) dateFilter.lte = new Date(to);
      where.date = { ...(where.date as object || {}), ...dateFilter };
    }

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: { account: { select: { name: true, balance: true, currency: true } }, splits: true },
        orderBy: { date: "desc" },
        skip: page * limit,
        take: limit,
      }),
      prisma.transaction.count({ where }),
    ]);

    const accountIds = [...new Set(transactions.map((t) => t.accountId))];
    for (const accountId of accountIds) {
      const windowTxns = transactions.filter((t) => t.accountId === accountId);
      const windowTxIds = new Set(windowTxns.map((t) => t.id));
      const latestDate = windowTxns.reduce((max, t) => (t.date > max ? t.date : max), new Date(0));
      const allForAccount = await prisma.transaction.findMany({
        where: { accountId, date: { lte: latestDate } },
        orderBy: { date: "asc" },
        select: { id: true, amount: true, type: true },
      });
      let running = 0;
      const runningMap: Record<string, number> = {};
      for (const tx of allForAccount) {
        if (tx.type === "income") running += tx.amount;
        else running -= tx.amount;
        if (windowTxIds.has(tx.id)) {
          runningMap[tx.id] = running;
        }
      }
      for (const tx of transactions) {
        if (runningMap[tx.id] !== undefined) {
          (tx as Record<string, unknown>).runningBalance = runningMap[tx.id];
        }
      }
    }

    return NextResponse.json({ transactions, total });
  } catch (error) {
    return apiError(error, "Failed to fetch transactions");
  }
}

async function applyCategorizationRules(description: string, amount: number): Promise<string | null> {
  const rules = await prisma.categorizationRule.findMany({
    where: { isActive: true },
    orderBy: { priority: "asc" },
  });
  for (const rule of rules) {
    const fieldValue = rule.conditionField === "amount" ? String(amount) : description.toLowerCase();
    const condValue = rule.conditionValue.toLowerCase();
    let match = false;
    switch (rule.conditionOperator) {
      case "contains": match = fieldValue.includes(condValue); break;
      case "equals": match = fieldValue === condValue; break;
      case "starts_with": match = fieldValue.startsWith(condValue); break;
      case "ends_with": match = fieldValue.endsWith(condValue); break;
      case "greater_than": match = parseFloat(fieldValue) > parseFloat(condValue); break;
      case "less_than": match = parseFloat(fieldValue) < parseFloat(condValue); break;
    }
    if (match) return rule.category;
  }
  return null;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    let category = body.category;
    if (!category || category === "Other") {
      const matched = await applyCategorizationRules(body.description, body.amount);
      if (matched) category = matched;
    }

    const splits = body.splits?.length > 0 ? body.splits : null;
    const totalAmount = splits ? splits.reduce((s: number, sp: { amount: number }) => s + sp.amount, 0) : body.amount;

    const transaction = await prisma.transaction.create({
      data: {
        accountId: body.accountId,
        amount: totalAmount,
        type: body.type,
        category: splits ? "Split" : category,
        description: body.description,
        date: new Date(body.date),
        isRecurring: body.isRecurring || false,
        attachment: body.attachment || null,
        splits: splits ? {
          create: splits.map((sp: { category: string; amount: number; description?: string }) => ({
            category: sp.category,
            amount: sp.amount,
            description: sp.description || null,
          })),
        } : undefined,
      },
      include: { splits: true },
    });

    await prisma.account.update({
      where: { id: body.accountId },
      data: {
        balance: {
          increment: body.type === "income" ? totalAmount : -totalAmount,
        },
      },
    });

    if (body.type === "expense") {
      const txDate = new Date(body.date);
      if (splits) {
        for (const sp of splits) {
          await prisma.envelope.updateMany({
            where: { category: sp.category, month: txDate.getMonth() + 1, year: txDate.getFullYear() },
            data: { spent: { increment: sp.amount } },
          });
        }
      } else {
        await prisma.envelope.updateMany({
          where: { category, month: txDate.getMonth() + 1, year: txDate.getFullYear() },
          data: { spent: { increment: totalAmount } },
        });
      }
    }

    return NextResponse.json({ transaction }, { status: 201 });
  } catch (error) {
    return apiError(error, "Failed to create transaction");
  }
}
