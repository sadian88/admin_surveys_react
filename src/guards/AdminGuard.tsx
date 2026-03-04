import { Navigate, Outlet } from 'react-router-dom';
import { useAdmin } from '../hooks/useAdmin';

export function AdminGuard() {
  const { token } = useAdmin();
  if (!token) return <Navigate to="/login" replace />;
  return <Outlet />;
}
