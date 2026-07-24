import { pgTable, text, numeric, boolean, timestamp, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const offersTable = pgTable("offers", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  // discount_type: percentage | flat | label (label = just a badge, no price change)
  discountType: text("discount_type").notNull().default("label"),
  discountValue: numeric("discount_value", { precision: 10, scale: 2 }).notNull().default("0"),
  badgeText: text("badge_text").notNull().default(""),
  // applies_to: all | category | product
  appliesTo: text("applies_to").notNull().default("all"),
  category: text("category"),
  productId: text("product_id"),
  active: boolean("active").notNull().default(true),
  showOnBanner: boolean("show_on_banner").notNull().default(false),
  bannerColor: text("banner_color").notNull().default("#E53935"),
  validUntil: timestamp("valid_until"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertOfferSchema = createInsertSchema(offersTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateOfferSchema = insertOfferSchema.partial();

export type InsertOffer = z.infer<typeof insertOfferSchema>;
export type Offer = typeof offersTable.$inferSelect;
