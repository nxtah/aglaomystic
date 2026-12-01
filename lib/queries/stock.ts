import "server-only";
import { desc, eq, type SQL } from "drizzle-orm";
import { db } from "@/lib/db";
import { admins, products, stockMovements as m, suppliers } from "@/lib/db/schema";

export function listMovements(where: SQL | undefined, limit: number, offset = 0) {
  return db.select({ id: m.id, type: m.type, delta: m.delta, stockAfter: m.stockAfter, note: m.note, unitCost: m.unitCost, saleId: m.saleId, createdAt: m.createdAt, productId: m.productId, product: products.name, admin: admins.name, supplier: suppliers.name })
    .from(m).innerJoin(products, eq(products.id, m.productId)).leftJoin(admins, eq(admins.id, m.adminId)).leftJoin(suppliers, eq(suppliers.id, m.supplierId))
    .where(where).orderBy(desc(m.id)).limit(limit).offset(offset);
}
export const listSuppliers = () => db.select().from(suppliers).orderBy(suppliers.name);
