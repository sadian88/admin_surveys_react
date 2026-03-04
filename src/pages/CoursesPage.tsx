import { useEffect, useState } from 'react';
import { getCourses, createCourse } from '../api/course.api';
import { useAdmin } from '../hooks/useAdmin';
import type { Course } from '../types';

const INPUT_CLS =
  'w-full rounded-[14px] border border-[#e2e8f0] px-3 py-2.5 text-sm text-[#1A365D] placeholder-[#999999] focus:outline-none focus:border-[#F37021] focus:shadow-[0_0_0_3px_rgba(243,112,33,0.12)] transition-all bg-white';
const LABEL_CLS = 'block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#999999] mb-1.5';

interface CourseForm {
  name: string;
  description: string;
  courseDate: string;
}

const EMPTY_FORM: CourseForm = { name: '', description: '', courseDate: '' };

export function CoursesPage() {
  const { token } = useAdmin();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CourseForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    getCourses(token)
      .then(setCourses)
      .catch(() => setError('No se pudieron cargar los cursos'))
      .finally(() => setLoading(false));
  }, [token]);

  function field(key: keyof CourseForm) {
    return {
      value: form[key],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setForm((prev) => ({ ...prev, [key]: e.target.value })),
    };
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !form.name.trim() || !form.courseDate) return;
    setSaving(true);
    setError('');
    try {
      const created = await createCourse(
        { name: form.name.trim(), description: form.description.trim() || undefined, courseDate: form.courseDate },
        token,
      );
      setCourses((prev) => [created, ...prev]);
      setForm(EMPTY_FORM);
      setShowForm(false);
    } catch {
      setError('No se pudo crear el curso');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-8 h-8 border-4 border-[#F37021] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-float-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1A365D]">Cursos</h1>
          <p className="text-sm text-[#666666] mt-1">{courses.length} curso{courses.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 bg-[#F37021] text-white px-4 py-2.5 rounded-2xl text-sm font-bold shadow-[0_4px_14px_rgba(243,112,33,0.4)] hover:-translate-y-0.5 transition-all"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={showForm ? 'M6 18L18 6M6 6l12 12' : 'M12 4v16m8-8H4'} />
          </svg>
          {showForm ? 'Cancelar' : 'Nuevo curso'}
        </button>
      </div>

      {error && <p className="text-sm text-[#dc2626]">{error}</p>}

      {/* Create form */}
      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-[20px] border border-[rgba(148,163,184,0.2)] p-6 space-y-4 animate-float-in shadow-[0_2px_12px_rgba(15,23,42,0.06)]">
          <h2 className="text-base font-bold text-[#1A365D]">Nuevo curso</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLS}>Nombre del curso *</label>
              <input type="text" className={INPUT_CLS} placeholder="Ej: Finanzas para emprendedores" {...field('name')} required />
            </div>
            <div>
              <label className={LABEL_CLS}>Fecha *</label>
              <input type="datetime-local" className={INPUT_CLS} {...field('courseDate')} required />
            </div>
            <div className="md:col-span-2">
              <label className={LABEL_CLS}>Descripción</label>
              <textarea
                rows={2}
                className={INPUT_CLS + ' resize-none'}
                placeholder="Descripción opcional..."
                {...field('description')}
              />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => { setShowForm(false); setForm(EMPTY_FORM); }}
              className="px-4 py-2 rounded-xl border border-[#e2e8f0] text-sm text-[#666666] hover:border-[#1A365D] hover:text-[#1A365D] transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-[#F37021] text-white rounded-2xl text-sm font-bold shadow-[0_4px_12px_rgba(243,112,33,0.35)] hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:translate-y-0"
            >
              {saving ? 'Guardando...' : 'Crear curso'}
            </button>
          </div>
        </form>
      )}

      {/* Course list */}
      {courses.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-[18px] border border-[rgba(148,163,184,0.2)]">
          <p className="text-[#999999] text-sm">No hay cursos registrados</p>
        </div>
      ) : (
        <div className="space-y-3">
          {courses.map((c) => (
            <div key={c.id} className="bg-white rounded-[18px] border border-[rgba(148,163,184,0.2)] px-5 py-4 shadow-[0_2px_8px_rgba(15,23,42,0.05)]">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-[#1A365D]">{c.name}</p>
                  {c.description && <p className="text-sm text-[#666666] mt-0.5">{c.description}</p>}
                  <p className="text-xs text-[#999999] mt-1.5">
                    {new Date(c.courseDate).toLocaleString('es-CO', { dateStyle: 'long', timeStyle: 'short' })}
                  </p>
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full flex-shrink-0 ml-4 ${
                  c.isActive ? 'bg-green-100 text-green-700' : 'bg-[#F7F8F9] text-[#999999]'
                }`}>
                  {c.isActive ? 'Activo' : 'Inactivo'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
