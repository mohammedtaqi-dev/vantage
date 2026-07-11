import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError, badRequest, notFound } from "@/lib/api-error";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    if (!body.accountId || !body.amount || !body.type || !body.category || !body.description || !body.frequency) {
      return badRequest("Missing required fields");
    }
    const existing = await prisma.recurringTransaction.findUnique({ where: { id } });
    if (!existing) return notFound("Recurring transaction not found");

    let nextDate: Date;
    if (body.nextDate) {
      nextDate = new Date(body.nextDate);
    } else {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const baseDate = body.startDate ? new Date(body.startDate) : today;
      switch (body.frequency) {
        case "weekly": nextDate = new Date(baseDate); break;
        case "monthly":
          nextDate = new Date(baseDate);
          if (nextDate.getDate() > 28) nextDate.setDate(28);
          break;
        case "yearly": nextDate = new Date(baseDate); break;
        default: nextDate = new Date(baseDate);
      }
      if (nextDate < today) nextDate = today;
    }

    const recurring = await prisma.recurringTransaction.update({
      where: { id },
      data: {
        accountId: body.accountId,
        amount: body.amount,
        type: body.type,
        category: body.category,
        description: body.description,
        frequency: body.frequency,
        nextDate,
        endDate: body.endDate ? new Date(body.endDate) : null,
        isActive: body.isActive !== undefined ? body.isActive : existing.isActive,
      },
    });
    return NextResponse.json({ recurring });
  } catch (error) {
    return apiError(error, "Failed to update recurring transaction");
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const item = await prisma.recurringTransaction.findUnique({ where: { id } });
    if (!item) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    await prisma.recurringTransaction.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return apiError(error, "Failed to delete recurring transaction");
  }
}
