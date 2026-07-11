import { prisma } from "@/lib/prisma";
import { badRequest, apiError } from "@/lib/api-error";

export async function GET() {
  try {
    const budgets = await prisma.budget.findMany({
      where: {},
      orderBy: [{ year: "desc" }, { month: "desc" }],
    });

    return Response.json({ budgets });
  } catch (error) {
    return apiError(error, "Failed to fetch budgets");
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.category || !body.amount || !body.month || !body.year) {
      return badRequest("Missing required fields (category, amount, month, year)");
    }

    const existing = await prisma.budget.findFirst({
      where: {
        category: body.category,
        month: body.month,
        year: body.year,
      },
    });

    if (existing) {
      return Response.json({ error: "Budget already exists for this category and month" }, { status: 400 });
    }

    const budget = await prisma.budget.create({
      data: {
        category: body.category,
        amount: body.amount,
        month: body.month,
        year: body.year,
      },
    });

    return Response.json({ budget }, { status: 201 });
  } catch (error) {
    return apiError(error, "Failed to create budget");
  }
}
