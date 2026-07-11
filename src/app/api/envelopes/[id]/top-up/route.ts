import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError, badRequest, notFound } from "@/lib/api-error";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    if (!body.amount || body.amount <= 0) return badRequest("Amount must be positive");
    const existing = await prisma.envelope.findUnique({ where: { id } });
    if (!existing) return notFound("Envelope not found");
    const envelope = await prisma.envelope.update({
      where: { id },
      data: { allocated: { increment: body.amount } },
    });
    return NextResponse.json({ envelope });
  } catch (error) {
    return apiError(error, "Failed to top up envelope");
  }
}
