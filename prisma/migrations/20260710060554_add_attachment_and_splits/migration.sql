-- AlterTable
ALTER TABLE "Transaction" ADD COLUMN "attachment" TEXT;

-- CreateTable
CREATE TABLE "SplitEntry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "transactionId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "description" TEXT,
    CONSTRAINT "SplitEntry_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "Transaction" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
