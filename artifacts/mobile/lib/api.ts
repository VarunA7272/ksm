const API_BASE = `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`;

export interface Product {
  id: string;
  name: string;
  price: number;
  unit: string;
  category: string;
  description: string;
  inStock: boolean;
  imageUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderItem {
  product: Pick<Product, 'id' | 'name' | 'price' | 'unit' | 'category'>;
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  items: OrderItem[];
  total: number;
  status: 'pending' | 'confirmed' | 'out_for_delivery' | 'delivered' | 'cancelled';
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Offer {
  id: string;
  title: string;
  description: string;
  discountType: 'percentage' | 'flat' | 'label';
  discountValue: number;
  badgeText: string;
  appliesTo: 'all' | 'category' | 'product';
  category?: string | null;
  productId?: string | null;
  active: boolean;
  showOnBanner: boolean;
  bannerColor: string;
  validUntil?: string | null;
  createdAt?: string;
}

export type StoreSettings = Record<string, string>;

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error ?? res.statusText);
  }
  return res.json();
}

function adminHeaders(password: string) {
  return { 'x-admin-key': password };
}

// --- Products ---
export const productsApi = {
  list: () => request<Product[]>('/products'),
  get: (id: string) => request<Product>(`/products/${id}`),
  create: (data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>, password: string) =>
    request<Product>('/products', { method: 'POST', body: JSON.stringify(data), headers: adminHeaders(password) }),
  update: (id: string, data: Partial<Omit<Product, 'id'>>, password: string) =>
    request<Product>(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data), headers: adminHeaders(password) }),
  delete: (id: string, password: string) =>
    request<{ success: boolean }>(`/products/${id}`, { method: 'DELETE', headers: adminHeaders(password) }),
};

// --- Orders ---
export const ordersApi = {
  create: (data: { customerName: string; phone: string; address: string; items: OrderItem[]; total: number }) =>
    request<Order>('/orders', { method: 'POST', body: JSON.stringify(data) }),
  list: (password: string) =>
    request<Order[]>('/orders', { headers: adminHeaders(password) }),
  updateStatus: (id: string, status: Order['status'], password: string) =>
    request<Order>(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }), headers: adminHeaders(password) }),
};

// --- Offers ---
export const offersApi = {
  list: () => request<Offer[]>('/offers'),
  listAll: (password: string) => request<Offer[]>('/offers/all', { headers: adminHeaders(password) }),
  create: (data: Omit<Offer, 'id' | 'createdAt'>, password: string) =>
    request<Offer>('/offers', { method: 'POST', body: JSON.stringify(data), headers: adminHeaders(password) }),
  update: (id: string, data: Partial<Omit<Offer, 'id'>>, password: string) =>
    request<Offer>(`/offers/${id}`, { method: 'PUT', body: JSON.stringify(data), headers: adminHeaders(password) }),
  delete: (id: string, password: string) =>
    request<{ success: boolean }>(`/offers/${id}`, { method: 'DELETE', headers: adminHeaders(password) }),
};

// --- Settings ---
export const settingsApi = {
  get: () => request<StoreSettings>('/settings'),
  update: (data: Partial<StoreSettings>, password: string) =>
    request<StoreSettings>('/settings', { method: 'PUT', body: JSON.stringify(data), headers: adminHeaders(password) }),
};
