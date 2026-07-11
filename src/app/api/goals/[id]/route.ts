import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError, badRequest, notFound } from "@/lib/api-error";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    if (!body.name || !body.targetAmount) {
      return badRequest("Missing required fields (name, targetAmount)");
    }
    const existing = await prisma.goal.findUnique({ where: { id } });
    if (!existing) return notFound("Goal not found");
    const goal = await prisma.goal.update({
      where: { id },
      data: {
        name: body.name,
        targetAmount: body.targetAmount,
        currentAmount: body.currentAmount ?? existing.currentAmount,
        deadline: body.deadline ? new Date(body.deadline) : existing.deadline,
      },
    });
    return NextResponse.json({ goal });
  } catch (error) {
    return apiError(error, "Failed to update goal");
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const existing = await prisma.goal.findUnique({ where: { id } });
    if (!existing) return notFound("Goal not found");
    await prisma.goal.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return apiError(error, "Failed to delete goal");
  }
}
