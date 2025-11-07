/*
  Warnings:

  - Made the column `storeId` on table `StoreShippingMethod` required. This step will fail if there are existing NULL values in that column.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_StoreShippingMethod" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "storeId" INTEGER NOT NULL,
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
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
