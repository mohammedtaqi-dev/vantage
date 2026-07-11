import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError, badRequest } from "@/lib/api-error";

export async function GET() {
  try {
    const recurring = await prisma.recurringTransaction.findMany({
      where: { isActive: true },
      include: { account: { select: { name: true } } },
      orderBy: { nextDate: "asc" },
    });
    return NextResponse.json({ recurring });
  } catch (error) {
    return apiError(error, "Failed to fetch recurring transactions");
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.accountId || !body.amount || !body.type || !body.category || !body.description || !body.frequency) {
      return badRequest("Missing required fields");
    }

    let nextDate: Date;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const baseDate = body.startDate ? new Date(body.startDate) : today;

    switch (body.frequency) {
      case "weekly":
        nextDate = new Date(baseDate);
        break;
      case "monthly":
        nextDate = new Date(baseDate);
        if (nextDate.getDate() > 28) nextDate.setDate(28);
        break;
      case "yearly":
        nextDate = new Date(baseDate);
        break;
      default:
        nextDate = new Date(baseDate);
    }

    if (nextDate < today) nextDate = today;

    const recurring = await prisma.recurringTransaction.create({
      data: {
        accountId: body.accountId,
        amount: body.amount,
        type: body.type,
        category: body.category,
        description: body.description,
        frequency: body.frequency,
        nextDate,
        endDate: body.endDate ? new Date(body.endDate) : null,
      },
    });

    return NextResponse.json({ recurring }, { status: 201 });
  } catch (error) {
    return apiError(error, "Failed to create recurring transaction");
  }
}
