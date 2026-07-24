import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const storeSettingsTable = pgTable("store_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type StoreSetting = typeof storeSettingsTable.$inferSelect;

// Default settings seeded on first launch
export const DEFAULT_SETTINGS: Record<string, string> = {
  store_name: "Khandelwal Super Mart",
  tagline: "Your Neighbourhood Super Mart",
  banner_subtitle: "Fresh. Local. Trusted.",
  address: "Jabalpur, Madhya Pradesh",
  phone: "+917848827245",
  whatsapp: "+917848827245",
  hours_weekday: "9:00 AM – 9:00 PM",
  hours_sunday: "10:00 AM – 7:00 PM",
  maps_url: "https://maps.google.com/?q=Khandelwal+Super+Mart+Jabalpur",
  admin_password: "khandelwal@2024",
};
