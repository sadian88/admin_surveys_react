import type { Attendee, NfcStatus } from '../types';
import { API_URL, authFetch } from './client';

const BASE = `${API_URL}/attendees`;

export interface AttendeeUpdatePayload {
  fullName?: string;
  documentNumber?: string;
  nfcUid?: string;
  nfcStatus?: NfcStatus;
}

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

export async function createAttendee(
  payload: { documentNumber: string; fullName: string },
  token: string,
): Promise<Attendee> {
  const res = await authFetch(`${BASE}/verify`, token, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('createAttendee failed');
  return res.json();
}

export async function updateAttendee(
  id: number,
  payload: AttendeeUpdatePayload,
  token: string,
): Promise<Attendee> {
  const res = await authFetch(`${BASE}/${id}`, token, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('updateAttendee failed');
  return res.json();
}

export async function deleteAttendee(id: number, token: string): Promise<void> {
  const res = await authFetch(`${BASE}/${id}`, token, { method: 'DELETE' });
  if (!res.ok) throw new Error('deleteAttendee failed');
}
