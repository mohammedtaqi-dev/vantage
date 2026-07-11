import { prisma } from "@/lib/prisma";
import { badRequest, apiError } from "@/lib/api-error";

export async function GET() {
  try {
    const goals = await prisma.goal.findMany({
      where: {},
      orderBy: { createdAt: "desc" },
    });

    return Response.json({ goals });
  } catch (error) {
    return apiError(error, "Failed to fetch goals");
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.name || !body.targetAmount) {
      return badRequest("Missing required fields (name, targetAmount)");
    }

    const goal = await prisma.goal.create({
      data: {
        name: body.name,
        targetAmount: body.targetAmount,
        currentAmount: body.currentAmount || 0,
        deadline: body.deadline ? new Date(body.deadline) : null,
      },
    });

    return Response.json({ goal }, { status: 201 });
  } catch (error) {
    return apiError(error, "Failed to create goal");
  }
}
