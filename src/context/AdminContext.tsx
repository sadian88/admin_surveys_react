import { createContext, useState, useEffect, type ReactNode } from 'react';
import type { AdminUser } from '../types';

interface AdminState {
  token: string | null;
  adminUser: AdminUser | null;
  setAuth: (token: string, user: AdminUser) => void;
  clear: () => void;
}

export const AdminContext = createContext<AdminState | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('admin_token'));
  const [adminUser, setAdminUser] = useState<AdminUser | null>(() => {
    const raw = localStorage.getItem('admin_user');
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    if (token) localStorage.setItem('admin_token', token);
    else localStorage.removeItem('admin_token');
  }, [token]);

  useEffect(() => {
    if (adminUser) localStorage.setItem('admin_user', JSON.stringify(adminUser));
    else localStorage.removeItem('admin_user');
  }, [adminUser]);

  function setAuth(newToken: string, user: AdminUser) {
    setToken(newToken);
    setAdminUser(user);
  }

  function clear() {
    setToken(null);
    setAdminUser(null);
  }

  return (
    <AdminContext.Provider value={{ token, adminUser, setAuth, clear }}>
      {children}
    </AdminContext.Provider>
  );
}
