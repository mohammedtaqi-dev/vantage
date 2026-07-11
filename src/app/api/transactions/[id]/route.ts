import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError, badRequest, notFound } from "@/lib/api-error";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const transaction = await prisma.transaction.findFirst({
      where: { id },
      include: { account: { select: { name: true, balance: true, currency: true } }, splits: true },
    });
    if (!transaction) return notFound("Transaction not found");
    return NextResponse.json({ transaction });
  } catch (error) {
    return apiError(error, "Failed to fetch transaction");
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();

    if (!body.type || !body.accountId) {
      return badRequest("Missing required fields (type, accountId)");
    }

    const existing = await prisma.transaction.findFirst({
      where: { id },
      include: { splits: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const oldDate = existing.date;
    const oldSplits = existing.splits;
    const oldAccountId = existing.accountId;
    const oldAmount = existing.amount;
    const oldType = existing.type;

    // Reverse old account balance impact
    const oldBalanceDelta = oldType === "income" ? -oldAmount : oldAmount;
    await prisma.account.update({
      where: { id: oldAccountId },
      data: { balance: { increment: oldBalanceDelta } },
    });

    // Reverse old envelope spent
    if (oldType === "expense") {
      if (oldSplits.length > 0) {
        for (const sp of oldSplits) {
          await prisma.envelope.updateMany({
            where: { category: sp.category, month: oldDate.getMonth() + 1, year: oldDate.getFullYear() },
            data: { spent: { decrement: sp.amount } },
          });
        }
      } else {
        await prisma.envelope.updateMany({
          where: { category: existing.category, month: oldDate.getMonth() + 1, year: oldDate.getFullYear() },
          data: { spent: { decrement: oldAmount } },
        });
      }
    }

    const splits = body.splits?.length > 0 ? body.splits : null;
    const totalAmount = splits ? splits.reduce((s: number, sp: { amount: number }) => s + sp.amount, 0) : body.amount;

    await prisma.splitEntry.deleteMany({ where: { transactionId: id } });

    const transaction = await prisma.transaction.update({
      where: { id },
      data: {
        amount: totalAmount,
        type: body.type,
        category: splits ? "Split" : body.category,
        description: body.description,
        date: new Date(body.date),
        accountId: body.accountId,
        isRecurring: body.isRecurring || false,
        attachment: body.attachment !== undefined ? body.attachment : existing.attachment,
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

    // Apply new account balance impact
    const newBalanceDelta = body.type === "income" ? totalAmount : -totalAmount;
    await prisma.account.update({
      where: { id: body.accountId },
      data: { balance: { increment: newBalanceDelta } },
    });

    // Apply new envelope spent
    if (body.type === "expense") {
      const newDate = new Date(body.date);
      if (splits) {
        for (const sp of splits) {
          await prisma.envelope.updateMany({
            where: { category: sp.category, month: newDate.getMonth() + 1, year: newDate.getFullYear() },
            data: { spent: { increment: sp.amount } },
          });
        }
      } else {
        await prisma.envelope.updateMany({
          where: { category: body.category, month: newDate.getMonth() + 1, year: newDate.getFullYear() },
          data: { spent: { increment: totalAmount } },
        });
      }
    }

    return NextResponse.json({ transaction });
  } catch (error) {
    return apiError(error, "Failed to update transaction");
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    const existing = await prisma.transaction.findFirst({
      where: { id },
      include: { splits: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    await prisma.transaction.delete({ where: { id } });

    await prisma.account.update({
      where: { id: existing.accountId },
      data: {
        balance: {
          increment: existing.type === "income" ? -existing.amount : existing.amount,
        },
      },
    });

    if (existing.type === "expense") {
      const txDate = existing.date;
      if (existing.splits.length > 0) {
        for (const sp of existing.splits) {
          await prisma.envelope.updateMany({
            where: { category: sp.category, month: txDate.getMonth() + 1, year: txDate.getFullYear() },
            data: { spent: { decrement: sp.amount } },
          });
        }
      } else {
        await prisma.envelope.updateMany({
          where: { category: existing.category, month: txDate.getMonth() + 1, year: txDate.getFullYear() },
          data: { spent: { decrement: existing.amount } },
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return apiError(error, "Failed to delete transaction");
  }
}
