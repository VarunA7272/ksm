import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";
import { adminAuth } from "../middleware/admin";
import { z } from "zod";

const router = Router();

const VALID_STATUSES = ["pending", "confirmed", "out_for_delivery", "delivered", "cancelled"] as const;

// POST /api/orders — create order (customers)
router.post("/", async (req, res) => {
  const { customerName, phone, address, items, total } = req.body;
  if (!customerName || !phone || !address || !items || total == null) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  const [order] = await db
    .insert(ordersTable)
    .values({
      customerName,
      phone,
      address,
      items,
      total: String(total),
      status: "pending",
    })
    .returning();
  res.status(201).json({ ...order, total: Number(order.total) });
});

// GET /api/orders — list all orders (admin only)
router.get("/", adminAuth, async (_req, res) => {
  const rows = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt));
  res.json(rows.map((o) => ({ ...o, total: Number(o.total) })));
});

// GET /api/orders/:id — single order (admin only)
router.get("/:id", adminAuth, async (req, res) => {
  const rows = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.id, req.params.id))
    .limit(1);
  if (!rows[0]) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json({ ...rows[0], total: Number(rows[0].total) });
});

// PUT /api/orders/:id/status — update order status (admin only)
router.put("/:id/status", adminAuth, async (req, res) => {
  const schema = z.object({ status: z.enum(VALID_STATUSES) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(", ")}` });
    return;
  }
  const [updated] = await db
    .update(ordersTable)
    .set({ status: parsed.data.status, updatedAt: new Date() })
    .where(eq(ordersTable.id, req.params.id))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json({ ...updated, total: Number(updated.total) });
});

export default router;
