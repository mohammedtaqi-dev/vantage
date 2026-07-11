import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError, badRequest } from "@/lib/api-error";

export async function GET() {
  try {
    const envelopes = await prisma.envelope.findMany({
      orderBy: [{ year: "desc" }, { month: "desc" }, { name: "asc" }],
    });
    return NextResponse.json({ envelopes });
  } catch (error) {
    return apiError(error, "Failed to fetch envelopes");
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.name || !body.category || !body.month || !body.year) {
      return badRequest("Missing required fields");
    }
    const envelope = await prisma.envelope.create({
      data: {
        name: body.name,
        category: body.category,
        allocated: body.allocated || 0,
        spent: 0,
        month: body.month,
        year: body.year,
        rollover: body.rollover || false,
      },
    });
    return NextResponse.json({ envelope }, { status: 201 });
  } catch (error) {
    return apiError(error, "Failed to create envelope");
  }
}
