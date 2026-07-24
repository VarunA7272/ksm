import { Request, Response, NextFunction } from "express";
import { db } from "@workspace/db";
import { storeSettingsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

export async function adminAuth(req: Request, res: Response, next: NextFunction) {
  const key = req.headers["x-admin-key"] as string | undefined;
  if (!key) {
    res.status(401).json({ error: "Admin key required" });
    return;
  }
  // Fetch admin password from settings
  const row = await db
    .select()
    .from(storeSettingsTable)
    .where(eq(storeSettingsTable.key, "admin_password"))
    .limit(1);
  const password = row[0]?.value ?? "khandelwal@2024";
  if (key !== password) {
    res.status(403).json({ error: "Invalid admin key" });
    return;
  }
  next();
}
