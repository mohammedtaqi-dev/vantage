import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError, badRequest, notFound } from "@/lib/api-error";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    if (!body.name) return badRequest("Category name is required");
    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) return notFound("Category not found");
    const updated = await prisma.category.update({
      where: { id },
      data: { name: body.name, color: body.color || category.color },
    });
    return NextResponse.json({ category: updated });
  } catch (error) {
    return apiError(error, "Failed to update category");
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return apiError(error, "Failed to delete category");
  }
}
