import type { Survey, SurveyConfig, SurveyResponse } from '../types';
import { API_URL, authFetch } from './client';

const BASE = `${API_URL}/admin/surveys`;

export async function getSurveys(token: string): Promise<Survey[]> {
  const res = await authFetch(BASE, token);
  if (!res.ok) throw new Error('getSurveys failed');
  return res.json();
}

export async function getSurvey(id: number, token: string): Promise<Survey> {
  const res = await authFetch(`${BASE}/${id}`, token);
  if (!res.ok) throw new Error('getSurvey failed');
  return res.json();
}

export async function createSurvey(payload: { title: string; config: SurveyConfig }, token: string): Promise<Survey> {
  const res = await authFetch(BASE, token, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('createSurvey failed');
  return res.json();
}

export async function updateSurvey(
  id: number,
  payload: { title?: string; config?: SurveyConfig },
  token: string,
): Promise<Survey> {
  const res = await authFetch(`${BASE}/${id}`, token, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('updateSurvey failed');
  return res.json();
}

export async function toggleSurveyStatus(id: number, isActive: boolean, token: string): Promise<Survey> {
  const res = await authFetch(`${BASE}/${id}/status`, token, {
    method: 'PATCH',
    body: JSON.stringify({ isActive }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.message ?? 'toggleStatus failed');
  }
  return res.json();
}

export async function assignSurvey(
  surveyId: number,
  attendeeIds: number[],
  token: string,
): Promise<{ assigned: number; skipped: number }> {
  const res = await authFetch(`${BASE}/${surveyId}/assign`, token, {
    method: 'POST',
    body: JSON.stringify({ attendeeIds }),
  });
  if (!res.ok) throw new Error('assignSurvey failed');
  return res.json();
}

export async function deleteSurvey(id: number, token: string): Promise<void> {
  const res = await authFetch(`${BASE}/${id}`, token, { method: 'DELETE' });
  if (!res.ok) throw new Error('deleteSurvey failed');
}

export async function getSurveyResponses(surveyId: number, token: string): Promise<SurveyResponse[]> {
  const res = await authFetch(`${BASE}/responses?surveyId=${surveyId}`, token);
  if (!res.ok) throw new Error('getSurveyResponses failed');
  return res.json();
}
