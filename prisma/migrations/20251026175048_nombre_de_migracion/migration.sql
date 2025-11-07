/*
  Warnings:

  - A unique constraint covering the columns `[shippingMethodId]` on the table `Store` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Store" ADD COLUMN "shippingMethodId" INTEGER;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_StoreShippingMethod" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "storeId" INTEGER,
    "type" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "coverageType" TEXT NOT NULL DEFAULT 'NATIONAL',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "StoreShippingMethod_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_StoreShippingMethod" ("active", "coverageType", "createdAt", "id", "name", "storeId", "type", "updatedAt") SELECT "active", "coverageType", "createdAt", "id", "name", "storeId", "type", "updatedAt" FROM "StoreShippingMethod";
DROP TABLE "StoreShippingMethod";
ALTER TABLE "new_StoreShippingMethod" RENAME TO "StoreShippingMethod";
CREATE UNIQUE INDEX "StoreShippingMethod_storeId_key" ON "StoreShippingMethod"("storeId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "Store_shippingMethodId_key" ON "Store"("shippingMethodId");
