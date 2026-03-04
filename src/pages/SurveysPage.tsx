import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getSurveys, toggleSurveyStatus, deleteSurvey } from '../api/survey.api';
import { useAdmin } from '../hooks/useAdmin';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { Survey } from '../types';

export function SurveysPage() {
  const { token } = useAdmin();
  const navigate = useNavigate();
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loading, setLoading] = useState(true);
  const [toDelete, setToDelete] = useState<Survey | null>(null);
  const [toggling, setToggling] = useState<number | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    getSurveys(token)
      .then(setSurveys)
      .catch(() => setError('No se pudieron cargar las encuestas'))
      .finally(() => setLoading(false));
  }, [token]);

  async function handleToggle(survey: Survey) {
    if (!token) return;
    setToggling(survey.id);
    try {
      const updated = await toggleSurveyStatus(survey.id, !survey.isActive, token);
      setSurveys((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : 'No se pudo cambiar el estado');
    } finally {
      setToggling(null);
    }
  }

  async function handleDelete() {
    if (!token || !toDelete) return;
    try {
      await deleteSurvey(toDelete.id, token);
      setSurveys((prev) => prev.filter((s) => s.id !== toDelete.id));
    } catch {
      alert('No se pudo eliminar la encuesta');
    } finally {
      setToDelete(null);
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
          <h1 className="text-2xl font-bold text-[#1A365D]">Encuestas</h1>
          <p className="text-sm text-[#666666] mt-1">{surveys.length} encuesta{surveys.length !== 1 ? 's' : ''} registrada{surveys.length !== 1 ? 's' : ''}</p>
        </div>
        <Link
          to="/surveys/new"
          className="flex items-center gap-2 bg-[#F37021] text-white px-4 py-2.5 rounded-2xl text-sm font-bold shadow-[0_4px_14px_rgba(243,112,33,0.4)] hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgba(243,112,33,0.45)] transition-all"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nueva encuesta
        </Link>
      </div>

      {error && <p className="text-sm text-[#dc2626]">{error}</p>}

      {surveys.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-[18px] border border-[rgba(148,163,184,0.2)]">
          <p className="text-[#999999] text-sm mb-4">No hay encuestas creadas aún</p>
          <Link to="/surveys/new" className="text-[#F37021] text-sm font-semibold hover:underline">
            Crear la primera →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {surveys.map((s) => {
            const sections = s.config?.sections ?? [];
            const totalQ = sections.reduce((acc, sec) => acc + sec.questions.length, 0);
            return (
              <div
                key={s.id}
                className="bg-white rounded-[18px] border border-[rgba(148,163,184,0.2)] shadow-[0_2px_10px_rgba(15,23,42,0.05)] px-5 py-4 flex items-center gap-4"
              >
                {/* Status dot */}
                <span
                  className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${s.isActive ? 'bg-green-500' : 'bg-[#999999]'}`}
                  title={s.isActive ? 'Activa' : 'Inactiva'}
                />

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[#1A365D] text-sm truncate">{s.title}</p>
                  <p className="text-xs text-[#999999] mt-0.5">
                    {sections.length} sección{sections.length !== 1 ? 'es' : ''} · {totalQ} pregunta{totalQ !== 1 ? 's' : ''}
                    {' · '}
                    {new Date(s.createdAt).toLocaleDateString('es-CO')}
                  </p>
                </div>

                {/* Badge */}
                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full flex-shrink-0 ${
                    s.isActive
                      ? 'bg-green-100 text-green-700'
                      : 'bg-[#F7F8F9] text-[#999999]'
                  }`}
                >
                  {s.isActive ? 'Activa' : 'Inactiva'}
                </span>

                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <Link
                    to={`/surveys/${s.id}/tabulation`}
                    title="Tabulación"
                    className="p-2 rounded-xl text-[#666666] hover:bg-[rgba(243,112,33,0.08)] hover:text-[#F37021] transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </Link>
                  <Link
                    to={`/surveys/${s.id}/assign`}
                    title="Asignar participantes"
                    className="p-2 rounded-xl text-[#666666] hover:bg-[rgba(0,173,239,0.08)] hover:text-[#00ADEF] transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                    </svg>
                  </Link>
                  <Link
                    to={`/surveys/${s.id}/responses`}
                    title="Ver respuestas"
                    className="p-2 rounded-xl text-[#666666] hover:bg-[rgba(0,173,239,0.08)] hover:text-[#00ADEF] transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </Link>
                  <button
                    onClick={() => navigate(`/surveys/${s.id}/edit`)}
                    title="Editar"
                    className="p-2 rounded-xl text-[#666666] hover:bg-[rgba(243,112,33,0.08)] hover:text-[#F37021] transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleToggle(s)}
                    disabled={toggling === s.id}
                    title={s.isActive ? 'Desactivar' : 'Activar'}
                    className="p-2 rounded-xl text-[#666666] hover:bg-[rgba(26,54,93,0.08)] hover:text-[#1A365D] disabled:opacity-50 transition-colors"
                  >
                    {toggling === s.id ? (
                      <div className="w-4 h-4 border-2 border-[#1A365D] border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
                      </svg>
                    )}
                  </button>
                  <button
                    onClick={() => setToDelete(s)}
                    title="Eliminar"
                    className="p-2 rounded-xl text-[#666666] hover:bg-red-50 hover:text-[#dc2626] transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Eliminar encuesta"
        message={`¿Estás seguro de eliminar "${toDelete?.title}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
