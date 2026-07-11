import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError, notFound } from "@/lib/api-error";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const budget = await prisma.budget.findUnique({ where: { id } });
    if (!budget) return notFound("Budget not found");
    return NextResponse.json({ budget });
  } catch (error) {
    return apiError(error, "Failed to fetch budget");
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const existing = await prisma.budget.findUnique({ where: { id } });
    if (!existing) return notFound("Budget not found");
    const budget = await prisma.budget.update({
      where: { id },
      data: {
        rollover: body.rollover,
        ...(body.rolloverAccountId !== undefined ? { rolloverAccountId: body.rolloverAccountId || null } : {}),
      },
    });
    return NextResponse.json({ budget });
  } catch (error) {
    return apiError(error, "Failed to update budget");
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const existing = await prisma.budget.findUnique({ where: { id } });
    if (!existing) return notFound("Budget not found");
    await prisma.budget.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return apiError(error, "Failed to delete budget");
  }
}
