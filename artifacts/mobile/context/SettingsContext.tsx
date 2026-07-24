import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { settingsApi, StoreSettings } from '@/lib/api';

const DEFAULT_SETTINGS: StoreSettings = {
  store_name: 'Khandelwal Super Mart',
  tagline: 'Your Neighbourhood Super Mart',
  banner_subtitle: 'Fresh. Local. Trusted.',
  address: 'Jabalpur, Madhya Pradesh',
  phone: '+917848827245',
  whatsapp: '+917848827245',
  hours_weekday: '9:00 AM – 9:00 PM',
  hours_sunday: '10:00 AM – 7:00 PM',
  maps_url: 'https://maps.google.com/?q=Khandelwal+Super+Mart+Jabalpur',
  admin_password: 'khandelwal@2024',
};

interface SettingsContextType {
  settings: StoreSettings;
  loading: boolean;
  refresh: () => Promise<void>;
  update: (data: Partial<StoreSettings>, password: string) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType>({
  settings: DEFAULT_SETTINGS,
  loading: false,
  refresh: async () => {},
  update: async () => {},
});

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await settingsApi.get();
      setSettings({ ...DEFAULT_SETTINGS, ...data });
    } catch {
      // Use defaults if API unreachable
    }
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const update = useCallback(async (data: Partial<StoreSettings>, password: string) => {
    const updated = await settingsApi.update(data, password);
    setSettings({ ...DEFAULT_SETTINGS, ...updated });
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loading, refresh, update }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
