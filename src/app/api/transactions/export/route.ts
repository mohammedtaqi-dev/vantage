import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError } from "@/lib/api-error";

export async function GET() {
  try {
    const transactions = await prisma.transaction.findMany({
      include: { account: { select: { name: true } } },
      orderBy: { date: "desc" },
    });

    const header = "Date,Description,Category,Type,Amount,Account";
    const rows = transactions.map((tx) => {
      const date = new Date(tx.date).toISOString().split("T")[0];
      const desc = `"${tx.description.replace(/"/g, '""')}"`;
      return `${date},${desc},${tx.category},${tx.type},${tx.amount.toFixed(2)},${tx.account.name}`;
    });

    const csv = [header, ...rows].join("\n");

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="vantage-transactions-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    return apiError(error, "Failed to export CSV");
  }
}
