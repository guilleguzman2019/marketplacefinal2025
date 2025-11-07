/*
  Warnings:

  - Added the required column `updatedAt` to the `StoreOrder` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_StoreOrder" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "orderId" INTEGER NOT NULL,
    "storeId" INTEGER NOT NULL,
    "shippingMethodId" INTEGER,
    "shippingPriceCents" INTEGER,
    "subtotalCents" INTEGER NOT NULL,
    "totalCents" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "StoreOrder_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "StoreOrder_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "StoreOrder_shippingMethodId_fkey" FOREIGN KEY ("shippingMethodId") REFERENCES "StoreShippingMethod" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_StoreOrder" ("id", "orderId", "shippingMethodId", "shippingPriceCents", "status", "storeId", "subtotalCents", "totalCents") SELECT "id", "orderId", "shippingMethodId", "shippingPriceCents", "status", "storeId", "subtotalCents", "totalCents" FROM "StoreOrder";
DROP TABLE "StoreOrder";
ALTER TABLE "new_StoreOrder" RENAME TO "StoreOrder";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
