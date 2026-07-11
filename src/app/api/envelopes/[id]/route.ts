import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError, notFound } from "@/lib/api-error";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const existing = await prisma.envelope.findUnique({ where: { id } });
    if (!existing) return notFound("Envelope not found");
    const envelope = await prisma.envelope.update({
      where: { id },
      data: {
        name: body.name,
        category: body.category,
        rollover: body.rollover,
      },
    });
    return NextResponse.json({ envelope });
  } catch (error) {
    return apiError(error, "Failed to update envelope");
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const existing = await prisma.envelope.findUnique({ where: { id } });
    if (!existing) return notFound("Envelope not found");
    await prisma.envelope.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return apiError(error, "Failed to delete envelope");
  }
}
