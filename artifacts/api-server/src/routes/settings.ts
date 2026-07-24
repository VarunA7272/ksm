import { Router } from "express";
import { db } from "@workspace/db";
import { storeSettingsTable } from "@workspace/db/schema";
import { adminAuth } from "../middleware/admin";

const router = Router();

// GET /api/settings — get all store settings as a flat object
router.get("/", async (_req, res) => {
  const rows = await db.select().from(storeSettingsTable);
  const settings: Record<string, string> = {};
  for (const row of rows) {
    settings[row.key] = row.value;
  }
  res.json(settings);
});

// PUT /api/settings — batch update settings (admin only)
// Body: { key: value, ... }
router.put("/", adminAuth, async (req, res) => {
  const updates = req.body as Record<string, string>;
  if (typeof updates !== "object" || Array.isArray(updates)) {
    res.status(400).json({ error: "Body must be a flat key-value object" });
    return;
  }

  for (const [key, value] of Object.entries(updates)) {
    if (typeof value !== "string") continue;
    await db
      .insert(storeSettingsTable)
      .values({ key, value })
      .onConflictDoUpdate({
        target: storeSettingsTable.key,
        set: { value, updatedAt: new Date() },
      });
  }

  // Return updated settings
  const rows = await db.select().from(storeSettingsTable);
  const settings: Record<string, string> = {};
  for (const row of rows) {
    settings[row.key] = row.value;
  }
  res.json(settings);
});

export default router;
