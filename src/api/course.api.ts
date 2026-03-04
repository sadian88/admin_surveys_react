import type { Course, CoursePayload } from '../types';
import { API_URL, authFetch } from './client';

const BASE = `${API_URL}/admin/courses`;

export async function getCourses(token: string): Promise<Course[]> {
  const res = await authFetch(BASE, token);
  if (!res.ok) throw new Error('getCourses failed');
  return res.json();
}

export async function createCourse(payload: CoursePayload, token: string): Promise<Course> {
  const res = await authFetch(BASE, token, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('createCourse failed');
  return res.json();
}
