import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError } from "@/lib/api-error";

export async function DELETE() {
  try {
    await prisma.splitEntry.deleteMany();
    await prisma.transaction.deleteMany();
    await prisma.recurringTransaction.deleteMany();
    await prisma.budget.deleteMany();
    await prisma.envelope.deleteMany();
    await prisma.categorizationRule.deleteMany();
    await prisma.goal.deleteMany();
    await prisma.category.deleteMany();
    await prisma.account.deleteMany();

    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error, "Failed to reset");
  }
}
