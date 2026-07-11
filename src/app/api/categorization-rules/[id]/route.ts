import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError, notFound } from "@/lib/api-error";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const existing = await prisma.categorizationRule.findUnique({ where: { id } });
    if (!existing) return notFound("Rule not found");
    const rule = await prisma.categorizationRule.update({
      where: { id },
      data: {
        priority: body.priority,
        conditionField: body.conditionField,
        conditionOperator: body.conditionOperator,
        conditionValue: body.conditionValue,
        category: body.category,
        isActive: body.isActive,
      },
    });
    return NextResponse.json({ rule });
  } catch (error) {
    return apiError(error, "Failed to update rule");
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const existing = await prisma.categorizationRule.findUnique({ where: { id } });
    if (!existing) return notFound("Rule not found");
    await prisma.categorizationRule.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return apiError(error, "Failed to delete rule");
  }
}
