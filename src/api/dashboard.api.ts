import type { DashboardStats, Survey } from '../types';
import { API_URL, authFetch } from './client';

export async function getStats(token: string): Promise<DashboardStats> {
  const res = await authFetch(`${API_URL}/dashboard/stats`, token);
  if (!res.ok) throw new Error('getStats failed');
  return res.json();
}

export async function getActiveSurveys(token: string): Promise<Survey[]> {
  const res = await authFetch(`${API_URL}/dashboard/active-surveys`, token);
  if (!res.ok) throw new Error('getActiveSurveys failed');
  return res.json();
}
