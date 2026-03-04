import type { Registration, RegistrationPayload } from '../types';
import { API_URL, authFetch } from './client';

const BASE = `${API_URL}/registrations`;

export async function getRegistrations(token: string): Promise<Registration[]> {
  const res = await authFetch(BASE, token);
  if (!res.ok) throw new Error('getRegistrations failed');
  return res.json();
}

export async function getRegistration(id: number, token: string): Promise<Registration> {
  const res = await authFetch(`${BASE}/${id}`, token);
  if (!res.ok) throw new Error('getRegistration failed');
  return res.json();
}

export async function updateRegistration(
  id: number,
  payload: Partial<RegistrationPayload>,
  token: string,
): Promise<Registration> {
  const res = await authFetch(`${BASE}/${id}`, token, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('updateRegistration failed');
  return res.json();
}

export async function deleteRegistration(id: number, token: string): Promise<void> {
  const res = await authFetch(`${BASE}/${id}`, token, { method: 'DELETE' });
  if (!res.ok) throw new Error('deleteRegistration failed');
}
