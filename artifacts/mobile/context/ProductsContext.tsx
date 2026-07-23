import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product, SEED_PRODUCTS } from '@/types';

const PRODUCTS_KEY = '@khandelwal:products';

const generateId = () =>
  Date.now().toString() + Math.random().toString(36).substr(2, 9);

interface ProductsContextType {
  products: Product[];
  loading: boolean;
  addProduct: (p: Omit<Product, 'id'>) => void;
  updateProduct: (p: Product) => void;
  deleteProduct: (id: string) => void;
  getProduct: (id: string) => Product | undefined;
}

const ProductsContext = createContext<ProductsContextType | null>(null);

export function ProductsProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(PRODUCTS_KEY).then((data) => {
      if (data) {
        const parsed: Product[] = JSON.parse(data);
        if (parsed.length > 0) {
          setProducts(parsed);
        } else {
          seed();
        }
      } else {
        seed();
      }
    }).finally(() => setLoading(false));
  }, []);

  const seed = () => {
    const seeded = SEED_PRODUCTS.map((p) => ({ ...p, id: generateId() }));
    setProducts(seeded);
    AsyncStorage.setItem(PRODUCTS_KEY, JSON.stringify(seeded));
  };

  const persist = (newProducts: Product[]) => {
    setProducts(newProducts);
    AsyncStorage.setItem(PRODUCTS_KEY, JSON.stringify(newProducts));
  };

  const addProduct = useCallback((p: Omit<Product, 'id'>) => {
    setProducts((prev) => {
      const newProduct = { ...p, id: generateId() };
      const updated = [...prev, newProduct];
      AsyncStorage.setItem(PRODUCTS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateProduct = useCallback((p: Product) => {
    setProducts((prev) => {
      const updated = prev.map((x) => (x.id === p.id ? p : x));
      AsyncStorage.setItem(PRODUCTS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => {
      const updated = prev.filter((x) => x.id !== id);
      AsyncStorage.setItem(PRODUCTS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const getProduct = useCallback((id: string) => products.find((p) => p.id === id), [products]);

  return (
    <ProductsContext.Provider value={{ products, loading, addProduct, updateProduct, deleteProduct, getProduct }}>
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error('useProducts must be used within ProductsProvider');
  return ctx;
}
