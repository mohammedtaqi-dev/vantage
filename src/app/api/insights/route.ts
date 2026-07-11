import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/api-error";

export async function GET() {
  try {
    const transactions = await prisma.transaction.findMany({
      where: {},
      orderBy: { date: "desc" },
    });

    const totalSpent = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);
    const totalIncome = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);

    const categoryBreakdown = transactions
      .filter((t) => t.type === "expense")
      .reduce(
        (acc, t) => {
          acc[t.category] = (acc[t.category] || 0) + t.amount;
          return acc;
        },
        {} as Record<string, number>
      );

    return Response.json({
      summary: { totalSpent, totalIncome, netSavings: totalIncome - totalSpent },
      categoryBreakdown,
      transactionCount: transactions.length,
    });
  } catch (error) {
    return apiError(error, "Failed to fetch insights");
  }
}
