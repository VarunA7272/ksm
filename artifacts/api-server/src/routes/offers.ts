import { Router } from "express";
import { db } from "@workspace/db";
import { offersTable, insertOfferSchema, updateOfferSchema } from "@workspace/db/schema";
import { eq, and, asc } from "drizzle-orm";
import { adminAuth } from "../middleware/admin";

const router = Router();

function normalise(o: typeof offersTable.$inferSelect) {
  return {
    ...o,
    discountValue: Number(o.discountValue),
  };
}

// GET /api/offers — list active offers (public)
router.get("/", async (_req, res) => {
  const rows = await db
    .select()
    .from(offersTable)
    .where(eq(offersTable.active, true))
    .orderBy(asc(offersTable.createdAt));
  res.json(rows.map(normalise));
});

// GET /api/offers/all — list all offers including inactive (admin)
router.get("/all", adminAuth, async (_req, res) => {
  const rows = await db.select().from(offersTable).orderBy(asc(offersTable.createdAt));
  res.json(rows.map(normalise));
});

// POST /api/offers — create (admin only)
router.post("/", adminAuth, async (req, res) => {
  const parsed = insertOfferSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues });
    return;
  }
  const [created] = await db.insert(offersTable).values(parsed.data).returning();
  res.status(201).json(normalise(created));
});

// PUT /api/offers/:id — update (admin only)
router.put("/:id", adminAuth, async (req, res) => {
  const parsed = updateOfferSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues });
    return;
  }
  const [updated] = await db
    .update(offersTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(offersTable.id, req.params.id))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Offer not found" });
    return;
  }
  res.json(normalise(updated));
});

// DELETE /api/offers/:id — delete (admin only)
router.delete("/:id", adminAuth, async (req, res) => {
  const [deleted] = await db
    .delete(offersTable)
    .where(eq(offersTable.id, req.params.id))
    .returning();
  if (!deleted) {
    res.status(404).json({ error: "Offer not found" });
    return;
  }
  res.json({ success: true });
});

export default router;
