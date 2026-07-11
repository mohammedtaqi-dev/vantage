import { NextResponse } from "next/server";

export function apiError(error: unknown, message = "Internal error", status = 500) {
  if (error instanceof Error && "code" in error && (error as any).code === "P2025") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  console.error("API Error:", error instanceof Error ? error.message : error);
  return NextResponse.json({ error: message }, { status });
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function notFound(message = "Not found") {
  return NextResponse.json({ error: message }, { status: 404 });
}
