import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable, insertProductSchema, updateProductSchema } from "@workspace/db/schema";
import { eq, asc } from "drizzle-orm";
import { adminAuth } from "../middleware/admin";

const router = Router();

// GET /api/products — list all products
router.get("/", async (_req, res) => {
  const rows = await db.select().from(productsTable).orderBy(asc(productsTable.createdAt));
  // Normalise numeric strings to numbers
  const products = rows.map((p) => ({
    ...p,
    price: Number(p.price),
  }));
  res.json(products);
});

// GET /api/products/:id — single product
router.get("/:id", async (req, res) => {
  const rows = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, req.params.id))
    .limit(1);
  if (!rows[0]) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json({ ...rows[0], price: Number(rows[0].price) });
});

// POST /api/products — create (admin only)
router.post("/", adminAuth, async (req, res) => {
  const parsed = insertProductSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues });
    return;
  }
  const [created] = await db.insert(productsTable).values(parsed.data).returning();
  res.status(201).json({ ...created, price: Number(created.price) });
});

// PUT /api/products/:id — update (admin only)
router.put("/:id", adminAuth, async (req, res) => {
  const parsed = updateProductSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues });
    return;
  }
  const [updated] = await db
    .update(productsTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(productsTable.id, req.params.id))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json({ ...updated, price: Number(updated.price) });
});

// DELETE /api/products/:id — delete (admin only)
router.delete("/:id", adminAuth, async (req, res) => {
  const [deleted] = await db
    .delete(productsTable)
    .where(eq(productsTable.id, req.params.id))
    .returning();
  if (!deleted) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json({ success: true });
});

export default router;
