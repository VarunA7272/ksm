import React, { createContext, useContext, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { settingsApi } from '@/lib/api';

const ADMIN_KEY = '@khandelwal:admin';

interface AdminContextType {
  isAdmin: boolean;
  adminPassword: string;
  login: (password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AdminContext = createContext<AdminContextType>({
  isAdmin: false,
  adminPassword: 'khandelwal@2024',
  login: async () => false,
  logout: async () => {},
});

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPassword, setAdminPassword] = useState('khandelwal@2024');

  const login = useCallback(async (password: string): Promise<boolean> => {
    // Fetch current password from settings
    try {
      const settings = await settingsApi.get();
      const serverPassword = settings.admin_password ?? 'khandelwal@2024';
      setAdminPassword(serverPassword);
      if (password === serverPassword) {
        setIsAdmin(true);
        await AsyncStorage.setItem(ADMIN_KEY, 'true');
        return true;
      }
    } catch {
      // Fallback: check against last known password
      if (password === adminPassword) {
        setIsAdmin(true);
        await AsyncStorage.setItem(ADMIN_KEY, 'true');
        return true;
      }
    }
    return false;
  }, [adminPassword]);

  const logout = useCallback(async () => {
    setIsAdmin(false);
    await AsyncStorage.removeItem(ADMIN_KEY);
  }, []);

  return (
    <AdminContext.Provider value={{ isAdmin, adminPassword, login, logout }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  return useContext(AdminContext);
}
