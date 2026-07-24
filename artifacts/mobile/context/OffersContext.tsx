import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { offersApi, Offer } from '@/lib/api';

interface OffersContextType {
  offers: Offer[];
  loading: boolean;
  refresh: () => Promise<void>;
  getOffersForProduct: (productId: string, category: string) => Offer[];
}

const OffersContext = createContext<OffersContextType>({
  offers: [],
  loading: false,
  refresh: async () => {},
  getOffersForProduct: () => [],
});

export function OffersProvider({ children }: { children: React.ReactNode }) {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await offersApi.list();
      setOffers(data);
    } catch {
      // Silently fail — no offers shown
    }
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const getOffersForProduct = useCallback(
    (productId: string, category: string): Offer[] => {
      return offers.filter((o) => {
        if (!o.active) return false;
        if (o.appliesTo === 'all') return true;
        if (o.appliesTo === 'category' && o.category === category) return true;
        if (o.appliesTo === 'product' && o.productId === productId) return true;
        return false;
      });
    },
    [offers]
  );

  return (
    <OffersContext.Provider value={{ offers, loading, refresh, getOffersForProduct }}>
      {children}
    </OffersContext.Provider>
  );
}

export function useOffers() {
  return useContext(OffersContext);
}
