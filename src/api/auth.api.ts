import type { LoginPayload, LoginResponse } from '../types';
import { API_URL } from './client';

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Credenciales inválidas');
  return res.json();
}
