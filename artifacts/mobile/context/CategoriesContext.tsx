import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { categoriesApi, ApiCategory } from '@/lib/api';
import { CATEGORY_CONFIG } from '@/types';

export interface CategoryConfig {
  id: string;
  name: string;
  icon: string;
  color: string;
  bg: string;
  sortOrder: number;
  active: boolean;
}

interface CategoriesContextType {
  categories: CategoryConfig[];          // active only, for customer UI
  allCategories: CategoryConfig[];       // all, for admin
  categoryNames: string[];               // ['All', 'Fruits & Veg', ...]
  getCategoryConfig: (name: string) => { icon: string; color: string; bg: string };
  loading: boolean;
  refresh: () => Promise<void>;
  refreshAll: (password: string) => Promise<void>;
}

const CategoriesContext = createContext<CategoriesContextType>({
  categories: [],
  allCategories: [],
  categoryNames: ['All'],
  getCategoryConfig: (name) => CATEGORY_CONFIG[name] ?? { icon: 'package', color: '#546E7A', bg: '#ECEFF1' },
  loading: false,
  refresh: async () => {},
  refreshAll: async () => {},
});

function toConfig(c: ApiCategory): CategoryConfig {
  return { id: c.id, name: c.name, icon: c.icon, color: c.color, bg: c.bgColor, sortOrder: c.sortOrder, active: c.active };
}

export function CategoriesProvider({ children }: { children: React.ReactNode }) {
  const [categories, setCategories] = useState<CategoryConfig[]>([]);
  const [allCategories, setAllCategories] = useState<CategoryConfig[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await categoriesApi.list();
      setCategories(data.map(toConfig));
    } catch {
      // keep whatever we have
    }
  }, []);

  const refreshAll = useCallback(async (password: string) => {
    try {
      const data = await categoriesApi.listAll(password);
      setAllCategories(data.map(toConfig));
    } catch {
      // keep whatever we have
    }
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const categoryNames = ['All', ...categories.map((c) => c.name)];

  const getCategoryConfig = useCallback(
    (name: string) => {
      const found = categories.find((c) => c.name === name) ?? allCategories.find((c) => c.name === name);
      if (found) return { icon: found.icon, color: found.color, bg: found.bg };
      return CATEGORY_CONFIG[name] ?? { icon: 'package', color: '#546E7A', bg: '#ECEFF1' };
    },
    [categories, allCategories]
  );

  return (
    <CategoriesContext.Provider value={{ categories, allCategories, categoryNames, getCategoryConfig, loading, refresh, refreshAll }}>
      {children}
    </CategoriesContext.Provider>
  );
}

export function useCategories() {
  return useContext(CategoriesContext);
}
