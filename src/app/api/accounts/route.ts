import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError, badRequest } from "@/lib/api-error";

export async function GET() {
  try {
    const accounts = await prisma.account.findMany({
      where: {},
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ accounts });
  } catch (error) {
    return apiError(error, "Failed to fetch accounts");
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.name || !body.type) {
      return badRequest("Missing required fields (name, type)");
    }
    const account = await prisma.account.create({
      data: {
        name: body.name,
        type: body.type,
        balance: body.balance || 0,
        currency: body.currency || "USD",
      },
    });
    return NextResponse.json({ account }, { status: 201 });
  } catch (error) {
    return apiError(error, "Failed to create account");
  }
}
