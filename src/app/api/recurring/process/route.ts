import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError } from "@/lib/api-error";

export async function POST() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = await prisma.recurringTransaction.findMany({
      where: {
        isActive: true,
        nextDate: { lte: today },
      },
    });

    let created = 0;
    const MAX_CATCH_UP = 12;

    for (const item of due) {
      const nextDate = new Date(item.nextDate);
      let catchUpCount = 0;

      while (nextDate <= today && catchUpCount < MAX_CATCH_UP) {
        await prisma.transaction.create({
          data: {
            accountId: item.accountId,
            amount: item.amount,
            type: item.type,
            category: item.category,
            description: item.description,
            date: nextDate,
            isRecurring: true,
          },
        });

        await prisma.account.update({
          where: { id: item.accountId },
          data: {
            balance: {
              increment: item.type === "income" ? item.amount : -item.amount,
            },
          },
        });

        created++;
        catchUpCount++;

        switch (item.frequency) {
          case "weekly":
            nextDate.setDate(nextDate.getDate() + 7);
            break;
          case "monthly": {
            let m = nextDate.getMonth() + 1;
            let y = nextDate.getFullYear();
            m++;
            if (m > 11) { m = 0; y++; }
            const daysInMonth = new Date(y, m + 1, 0).getDate();
            const day = Math.min(nextDate.getDate(), daysInMonth);
            nextDate.setFullYear(y, m, day);
            break;
          }
          case "yearly":
            nextDate.setFullYear(nextDate.getFullYear() + 1);
            break;
        }
      }

      if (item.endDate && nextDate > new Date(item.endDate)) {
        await prisma.recurringTransaction.update({
          where: { id: item.id },
          data: { isActive: false },
        });
      } else {
        await prisma.recurringTransaction.update({
          where: { id: item.id },
          data: { nextDate },
        });
      }
    }

    return NextResponse.json({ created });
  } catch (error) {
    return apiError(error, "Failed to process recurring transactions");
  }
}
