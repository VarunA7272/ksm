import { db } from "@workspace/db";
import { productsTable, storeSettingsTable, categoriesTable, DEFAULT_SETTINGS } from "@workspace/db/schema";
import { sql } from "drizzle-orm";

const SEED_PRODUCTS = [
  // Fruits & Veg
  { name: "Fresh Onion", price: "40", unit: "1 kg", category: "Fruits & Veg", description: "Fresh locally sourced onions", inStock: true },
  { name: "Fresh Tomato", price: "30", unit: "1 kg", category: "Fruits & Veg", description: "Farm fresh tomatoes", inStock: true },
  { name: "Potato", price: "35", unit: "1 kg", category: "Fruits & Veg", description: "Premium quality potatoes", inStock: true },
  { name: "Banana", price: "60", unit: "1 dozen", category: "Fruits & Veg", description: "Fresh yellow bananas", inStock: true },
  // Dairy
  { name: "Whole Milk", price: "55", unit: "1 litre", category: "Dairy", description: "Full cream pasteurised milk", inStock: true },
  { name: "Paneer", price: "340", unit: "500 g", category: "Dairy", description: "Fresh homemade style paneer", inStock: true },
  { name: "Curd", price: "50", unit: "500 g", category: "Dairy", description: "Thick set curd", inStock: true },
  { name: "Butter", price: "120", unit: "100 g", category: "Dairy", description: "Amul salted butter", inStock: true },
  // Grains & Pulses
  { name: "Basmati Rice", price: "120", unit: "1 kg", category: "Grains & Pulses", description: "Long grain aged basmati", inStock: true },
  { name: "Toor Dal", price: "140", unit: "1 kg", category: "Grains & Pulses", description: "Split pigeon peas", inStock: true },
  { name: "Chana Dal", price: "100", unit: "1 kg", category: "Grains & Pulses", description: "Split chickpeas", inStock: true },
  { name: "Whole Wheat Flour", price: "45", unit: "1 kg", category: "Grains & Pulses", description: "Chakki atta for rotis", inStock: true },
  // Beverages
  { name: "Frooti Mango Drink", price: "20", unit: "250 ml", category: "Beverages", description: "Mango flavoured drink", inStock: true },
  { name: "Bisleri Water", price: "20", unit: "1 litre", category: "Beverages", description: "Packaged mineral water", inStock: true },
  { name: "Tata Tea Premium", price: "225", unit: "250 g", category: "Beverages", description: "Strong blend tea", inStock: true },
  { name: "Nescafé Classic", price: "240", unit: "100 g", category: "Beverages", description: "Instant coffee granules", inStock: true },
  // Snacks
  { name: "Lay's Classic", price: "20", unit: "26 g", category: "Snacks", description: "Salted potato chips", inStock: true },
  { name: "Parle-G Biscuits", price: "10", unit: "100 g", category: "Snacks", description: "Classic glucose biscuits", inStock: true },
  { name: "Maggi Noodles", price: "14", unit: "70 g", category: "Snacks", description: "2-minute masala noodles", inStock: true },
  // Household
  { name: "Vim Dishwash Liquid", price: "99", unit: "750 ml", category: "Household", description: "Grease cutting dish cleaner", inStock: true },
  { name: "Surf Excel Detergent", price: "145", unit: "1 kg", category: "Household", description: "Tough stain remover powder", inStock: true },
];

export async function seedDatabase() {
  // Seed products if table is empty
  const existing = await db.select({ count: sql<number>`count(*)` }).from(productsTable);
  const count = Number(existing[0]?.count ?? 0);
  if (count === 0) {
    await db.insert(productsTable).values(SEED_PRODUCTS);
    console.log(`Seeded ${SEED_PRODUCTS.length} products`);
  }

  // Seed store settings (upsert each default key)
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await db
      .insert(storeSettingsTable)
      .values({ key, value })
      .onConflictDoNothing();
  }
  console.log("Store settings seeded");
}
