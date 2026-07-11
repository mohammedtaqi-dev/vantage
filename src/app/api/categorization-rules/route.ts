import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError, badRequest } from "@/lib/api-error";

export async function GET() {
  try {
    const rules = await prisma.categorizationRule.findMany({
      orderBy: { priority: "asc" },
    });
    return NextResponse.json({ rules });
  } catch (error) {
    return apiError(error, "Failed to fetch rules");
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.conditionField || !body.conditionOperator || !body.conditionValue || !body.category) {
      return badRequest("Missing required fields");
    }
    const rule = await prisma.categorizationRule.create({
      data: {
        priority: body.priority ?? 0,
        conditionField: body.conditionField,
        conditionOperator: body.conditionOperator,
        conditionValue: body.conditionValue,
        category: body.category,
        isActive: body.isActive ?? true,
      },
    });
    return NextResponse.json({ rule }, { status: 201 });
  } catch (error) {
    return apiError(error, "Failed to create rule");
  }
}
