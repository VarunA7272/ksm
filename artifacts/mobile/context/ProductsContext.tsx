import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { productsApi, Product } from '@/lib/api';

interface ProductsContextType {
  products: Product[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  addProduct: (data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>, password: string) => Promise<void>;
  updateProduct: (id: string, data: Partial<Omit<Product, 'id'>>, password: string) => Promise<void>;
  deleteProduct: (id: string, password: string) => Promise<void>;
  getProduct: (id: string) => Product | undefined;
}

const ProductsContext = createContext<ProductsContextType>({
  products: [],
  loading: false,
  error: null,
  refresh: async () => {},
  addProduct: async () => {},
  updateProduct: async () => {},
  deleteProduct: async () => {},
  getProduct: () => undefined,
});

export function ProductsProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const data = await productsApi.list();
      setProducts(data);
    } catch (e: any) {
      setError(e.message ?? 'Failed to load products');
    }
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const addProduct = useCallback(async (data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>, password: string) => {
    const created = await productsApi.create(data, password);
    setProducts((prev) => [...prev, created]);
  }, []);

  const updateProduct = useCallback(async (id: string, data: Partial<Omit<Product, 'id'>>, password: string) => {
    const updated = await productsApi.update(id, data, password);
    setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
  }, []);

  const deleteProduct = useCallback(async (id: string, password: string) => {
    await productsApi.delete(id, password);
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const getProduct = useCallback((id: string) => products.find((p) => p.id === id), [products]);

  return (
    <ProductsContext.Provider value={{ products, loading, error, refresh, addProduct, updateProduct, deleteProduct, getProduct }}>
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  return useContext(ProductsContext);
}
