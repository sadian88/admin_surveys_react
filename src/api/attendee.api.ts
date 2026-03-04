import type { Attendee } from '../types';
import { API_URL, authFetch } from './client';

const BASE = `${API_URL}/attendees`;

export async function getAttendees(token: string): Promise<Attendee[]> {
  const res = await authFetch(BASE, token);
  if (!res.ok) throw new Error('getAttendees failed');
  return res.json();
}

export async function getAttendee(id: number, token: string): Promise<Attendee> {
  const res = await authFetch(`${BASE}/${id}`, token);
  if (!res.ok) throw new Error('getAttendee failed');
  return res.json();
}
