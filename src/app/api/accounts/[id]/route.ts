import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError, badRequest, notFound } from "@/lib/api-error";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const account = await prisma.account.findUnique({ where: { id } });
    if (!account) return notFound("Account not found");
    return NextResponse.json({ account });
  } catch (error) {
    return apiError(error, "Failed to fetch account");
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    if (!body.name || !body.type) {
      return badRequest("Missing required fields (name, type)");
    }
    const existing = await prisma.account.findUnique({ where: { id } });
    if (!existing) return notFound("Account not found");
    const account = await prisma.account.update({
      where: { id },
      data: {
        name: body.name,
        type: body.type,
        currency: body.currency,
      },
    });
    return NextResponse.json({ account });
  } catch (error) {
    return apiError(error, "Failed to update account");
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const existing = await prisma.account.findUnique({ where: { id } });
    if (!existing) return notFound("Account not found");
    await prisma.account.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return apiError(error, "Failed to delete account");
  }
}
