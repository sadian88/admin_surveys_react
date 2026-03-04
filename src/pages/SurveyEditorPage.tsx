import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createSurvey, getSurvey, updateSurvey } from '../api/survey.api';
import { useAdmin } from '../hooks/useAdmin';
import { SurveyBuilder } from '../components/SurveyBuilder/SurveyBuilder';
import type { SurveyConfig } from '../types';

const EMPTY_CONFIG: SurveyConfig = { sections: [] };

export function SurveyEditorPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const { token } = useAdmin();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [config, setConfig] = useState<SurveyConfig>(EMPTY_CONFIG);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit || !token) return;
    getSurvey(Number(id), token)
      .then((s) => {
        setTitle(s.title);
        setConfig(s.config ?? EMPTY_CONFIG);
      })
      .catch(() => setError('No se pudo cargar la encuesta'))
      .finally(() => setLoading(false));
  }, [id, isEdit, token]);

  async function handleSave() {
    if (!token || !title.trim()) return;
    setSaving(true);
    setError('');
    try {
      if (isEdit) {
        await updateSurvey(Number(id), { title: title.trim(), config }, token);
      } else {
        await createSurvey({ title: title.trim(), config }, token);
      }
      navigate('/surveys');
    } catch {
      setError('No se pudo guardar la encuesta');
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

  const totalQ = config.sections.reduce((acc, s) => acc + s.questions.length, 0);

  return (
    <div className="space-y-6 animate-float-in max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <button
            onClick={() => navigate('/surveys')}
            className="text-sm text-[#666666] hover:text-[#F37021] flex items-center gap-1 mb-1 transition-colors"
          >
            ← Volver
          </button>
          <h1 className="text-2xl font-bold text-[#1A365D]">
            {isEdit ? 'Editar encuesta' : 'Nueva encuesta'}
          </h1>
          <p className="text-sm text-[#999999] mt-1">
            {config.sections.length} sección{config.sections.length !== 1 ? 'es' : ''} · {totalQ} pregunta{totalQ !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving || !title.trim()}
          className="flex items-center gap-2 bg-[#F37021] text-white px-5 py-2.5 rounded-2xl text-sm font-bold shadow-[0_4px_14px_rgba(243,112,33,0.4)] hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-y-0"
        >
          {saving ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          )}
          {saving ? 'Guardando...' : 'Guardar'}
        </button>
      </div>

      {error && <p className="text-sm text-[#dc2626] bg-red-50 rounded-xl px-4 py-2.5">{error}</p>}

      {/* Title */}
      <div className="bg-white rounded-[18px] border border-[rgba(148,163,184,0.2)] p-5">
        <label className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#999999] mb-2">
          Título de la encuesta *
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ej: Encuesta de satisfacción del curso..."
          className="w-full rounded-[14px] border border-[#e2e8f0] px-4 py-3 text-sm text-[#1A365D] placeholder-[#999999] focus:outline-none focus:border-[#F37021] focus:shadow-[0_0_0_3px_rgba(243,112,33,0.15)] transition-all"
        />
      </div>

      {/* Builder */}
      <div>
        <h2 className="text-base font-bold text-[#1A365D] mb-4">Estructura de la encuesta</h2>
        <SurveyBuilder config={config} onChange={setConfig} />
      </div>
    </div>
  );
}
