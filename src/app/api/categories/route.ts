import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError, badRequest } from "@/lib/api-error";

const defaultCategories = [
  { name: "Food & Dining", color: "#ef4444" },
  { name: "Transportation", color: "#f59e0b" },
  { name: "Shopping", color: "#8b5cf6" },
  { name: "Entertainment", color: "#ec4899" },
  { name: "Bills & Utilities", color: "#f97316" },
  { name: "Housing", color: "#14b8a6" },
  { name: "Health & Fitness", color: "#10b981" },
  { name: "Education", color: "#6366f1" },
  { name: "Travel", color: "#3b82f6" },
  { name: "Income", color: "#22c55e" },
  { name: "Transfer", color: "#6b7280" },
  { name: "Other", color: "#94a3b8" },
];

export async function GET() {
  try {
    let categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
    });
    if (categories.length === 0) {
      await prisma.category.createMany({
        data: defaultCategories,
      });
      categories = await prisma.category.findMany({
        orderBy: { name: "asc" },
      });
    }
    return NextResponse.json({ categories });
  } catch (error) {
    return apiError(error, "Failed to fetch categories");
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.name) return badRequest("Category name is required");
    const existing = await prisma.category.findUnique({
      where: { name: body.name },
    });
    if (existing) {
      return NextResponse.json({ error: "Category already exists" }, { status: 400 });
    }
    const category = await prisma.category.create({
      data: { name: body.name, color: body.color || "#3b82f6" },
    });
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    return apiError(error, "Failed to create category");
  }
}
