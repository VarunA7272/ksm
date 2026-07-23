export interface Product {
  id: string;
  name: string;
  price: number;
  unit: string;
  category: string;
  description: string;
  inStock: boolean;
  imageUrl?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export const CATEGORIES = [
  'All',
  'Fruits & Veg',
  'Dairy',
  'Grains & Pulses',
  'Beverages',
  'Snacks',
  'Household',
];

export const CATEGORY_CONFIG: Record<string, { color: string; icon: string; bg: string }> = {
  'Fruits & Veg': { color: '#2E7D32', icon: 'feather', bg: '#E8F5E9' },
  'Dairy': { color: '#E65100', icon: 'droplet', bg: '#FFF3E0' },
  'Grains & Pulses': { color: '#4E342E', icon: 'package', bg: '#EFEBE9' },
  'Beverages': { color: '#0277BD', icon: 'coffee', bg: '#E1F5FE' },
  'Snacks': { color: '#AD1457', icon: 'zap', bg: '#FCE4EC' },
  'Household': { color: '#6A1B9A', icon: 'home', bg: '#F3E5F5' },
};

export const SEED_PRODUCTS: Omit<Product, 'id'>[] = [
  // Fruits & Veg
  { name: 'Fresh Onion', price: 40, unit: 'kg', category: 'Fruits & Veg', description: 'Fresh locally sourced onions', inStock: true },
  { name: 'Ripe Tomato', price: 30, unit: 'kg', category: 'Fruits & Veg', description: 'Farm fresh ripe tomatoes', inStock: true },
  { name: 'Potato', price: 25, unit: 'kg', category: 'Fruits & Veg', description: 'Premium quality potatoes', inStock: true },
  { name: 'Banana', price: 50, unit: 'dozen', category: 'Fruits & Veg', description: 'Sweet ripe yellow bananas', inStock: true },
  { name: 'Capsicum', price: 80, unit: 'kg', category: 'Fruits & Veg', description: 'Fresh green capsicum', inStock: true },
  // Dairy
  { name: 'Full Cream Milk', price: 60, unit: 'ltr', category: 'Dairy', description: 'Fresh full cream milk daily', inStock: true },
  { name: 'Fresh Paneer', price: 120, unit: '250g', category: 'Dairy', description: 'Soft fresh homemade paneer', inStock: true },
  { name: 'Dahi / Curd', price: 45, unit: '500g', category: 'Dairy', description: 'Creamy thick curd', inStock: true },
  { name: 'Amul Butter', price: 55, unit: '100g', category: 'Dairy', description: 'Amul salted butter', inStock: true },
  // Grains & Pulses
  { name: 'Basmati Rice', price: 120, unit: 'kg', category: 'Grains & Pulses', description: 'Long grain premium basmati', inStock: true },
  { name: 'Toor Dal', price: 150, unit: 'kg', category: 'Grains & Pulses', description: 'Premium washed toor dal', inStock: true },
  { name: 'Wheat Flour (Atta)', price: 45, unit: 'kg', category: 'Grains & Pulses', description: 'Chakki fresh wheat atta', inStock: true },
  { name: 'Chana Dal', price: 130, unit: 'kg', category: 'Grains & Pulses', description: 'Washed yellow chana dal', inStock: true },
  // Beverages
  { name: 'Pepsi', price: 40, unit: '500ml', category: 'Beverages', description: 'Chilled refreshing Pepsi', inStock: true },
  { name: 'Tropicana Orange', price: 80, unit: '1ltr', category: 'Beverages', description: '100% pure orange juice', inStock: true },
  { name: 'Bisleri Water', price: 20, unit: '1ltr', category: 'Beverages', description: 'Packaged mineral water', inStock: true },
  // Snacks
  { name: "Lay's Classic", price: 30, unit: 'pack', category: 'Snacks', description: 'Classic salted potato chips', inStock: true },
  { name: 'Parle-G Biscuit', price: 10, unit: 'pack', category: 'Snacks', description: "India's favourite biscuit", inStock: true },
  { name: 'Maggi Noodles', price: 15, unit: 'pack', category: 'Snacks', description: '2-minute instant noodles', inStock: true },
  // Household
  { name: 'Surf Excel', price: 140, unit: '500g', category: 'Household', description: 'Superior washing powder', inStock: true },
  { name: 'Vim Dishwash Bar', price: 60, unit: 'bar', category: 'Household', description: 'Lemon dishwash bar', inStock: true },
];
