import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError } from "@/lib/api-error";

export async function POST() {
  try {
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const rolloverBudgets = await prisma.budget.findMany({
      where: {
        rollover: true,
        OR: [
          { year: { lt: currentYear } },
          { year: currentYear, month: { lt: currentMonth } },
        ],
      },
    });

    const results = [];
    for (const budget of rolloverBudgets) {
      const leftover = Math.max(0, budget.amount - budget.spent);
      if (leftover <= 0) continue;

      if (budget.rolloverAccountId) {
        const account = await prisma.account.findUnique({ where: { id: budget.rolloverAccountId } });
        if (account) {
          await prisma.transaction.create({
            data: {
              accountId: budget.rolloverAccountId,
              amount: leftover,
              type: "income",
              category: "Rollover",
              description: `Rollover from ${budget.category} (${months[budget.month - 1] || budget.month} ${budget.year})`,
              date: now,
            },
          });
          await prisma.account.update({
            where: { id: budget.rolloverAccountId },
            data: { balance: { increment: leftover } },
          });
          results.push({ category: budget.category, leftover, deposited: account.name });
        }
      } else {
        let nextMonth = budget.month + 1;
        let nextYear = budget.year;
        if (nextMonth > 12) { nextMonth = 1; nextYear++; }

        const existing = await prisma.budget.findFirst({
          where: { category: budget.category, month: nextMonth, year: nextYear },
        });

        if (existing) {
          await prisma.budget.update({
            where: { id: existing.id },
            data: { amount: existing.amount + leftover },
          });
        } else {
          await prisma.budget.create({
            data: {
              category: budget.category,
              amount: leftover,
              month: nextMonth,
              year: nextYear,
              rollover: false,
            },
          });
        }
        results.push({ category: budget.category, leftover, nextMonth, nextYear });
      }

      await prisma.budget.update({
        where: { id: budget.id },
        data: { rollover: false },
      });
    }

    return NextResponse.json({ rolledOver: results.length > 0, results });
  } catch (error) {
    return apiError(error, "Rollover failed");
  }
}

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
