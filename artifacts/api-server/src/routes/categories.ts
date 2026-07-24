import { Router } from "express";
import { db } from "@workspace/db";
import { categoriesTable, insertCategorySchema, updateCategorySchema } from "@workspace/db/schema";
import { eq, asc } from "drizzle-orm";
import { adminAuth } from "../middleware/admin";

const router = Router();

// GET /api/categories — list all active categories (public)
router.get("/", async (_req, res) => {
  const rows = await db
    .select()
    .from(categoriesTable)
    .where(eq(categoriesTable.active, true))
    .orderBy(asc(categoriesTable.sortOrder), asc(categoriesTable.name));
  res.json(rows);
});

// GET /api/categories/all — list all including inactive (admin)
router.get("/all", adminAuth, async (_req, res) => {
  const rows = await db
    .select()
    .from(categoriesTable)
    .orderBy(asc(categoriesTable.sortOrder), asc(categoriesTable.name));
  res.json(rows);
});

// POST /api/categories — create (admin)
router.post("/", adminAuth, async (req, res) => {
  const parsed = insertCategorySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues });
    return;
  }
  const [created] = await db.insert(categoriesTable).values(parsed.data).returning();
  res.status(201).json(created);
});

// PUT /api/categories/:id — update (admin)
router.put("/:id", adminAuth, async (req, res) => {
  const parsed = updateCategorySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues });
    return;
  }
  const [updated] = await db
    .update(categoriesTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(categoriesTable.id, req.params.id))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  res.json(updated);
});

// DELETE /api/categories/:id — delete (admin)
router.delete("/:id", adminAuth, async (req, res) => {
  const [deleted] = await db
    .delete(categoriesTable)
    .where(eq(categoriesTable.id, req.params.id))
    .returning();
  if (!deleted) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  res.json({ success: true });
});

export default router;
