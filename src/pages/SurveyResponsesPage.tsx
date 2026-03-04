import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getSurveyResponses, getSurvey } from '../api/survey.api';
import { useAdmin } from '../hooks/useAdmin';
import type { Survey, SurveyResponse } from '../types';

export function SurveyResponsesPage() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAdmin();
  const navigate = useNavigate();

  const [survey, setSurvey] = useState<Survey | null>(null);
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!token || !id) return;
    const surveyId = Number(id);
    Promise.all([getSurvey(surveyId, token), getSurveyResponses(surveyId, token)])
      .then(([s, r]) => { setSurvey(s); setResponses(r); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id, token]);

  const allQuestions = survey?.config?.sections?.flatMap((s) => s.questions) ?? [];

  const filtered = query.trim()
    ? responses.filter((r) => {
        const q = query.toLowerCase();
        return (
          r.attendee?.fullName.toLowerCase().includes(q) ||
          r.attendee?.documentNumber.toLowerCase().includes(q) ||
          String(r.attendeeId).includes(q) ||
          Object.values(r.answers).some((v) => String(v).toLowerCase().includes(q))
        );
      })
    : responses;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-8 h-8 border-4 border-[#F37021] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-float-in">
      <div className="flex items-start justify-between gap-4">
        <div>
          <button
            onClick={() => navigate('/surveys')}
            className="text-sm text-[#666666] hover:text-[#F37021] flex items-center gap-1 mb-1 transition-colors"
          >
            ← Volver
          </button>
          <h1 className="text-2xl font-bold text-[#1A365D]">Respuestas</h1>
          <p className="text-sm text-[#666666] mt-1">{survey?.title}</p>
        </div>
        <Link
          to={`/surveys/${id}/tabulation`}
          className="flex-shrink-0 text-sm font-semibold text-[#F37021] hover:underline mt-7"
        >
          Ver tabulación →
        </Link>
      </div>

      {/* Stats row */}
      <div className="flex gap-4 flex-wrap">
        {[
          { label: 'Total', value: responses.length },
          { label: 'Completadas', value: responses.filter((r) => r.isCompleted).length },
          { label: 'En progreso', value: responses.filter((r) => !r.isCompleted).length },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-[14px] border border-[rgba(148,163,184,0.2)] px-5 py-3 min-w-[120px]">
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#999999]">{s.label}</p>
            <p className="text-2xl font-bold text-[#1A365D]">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999999]" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por participante o respuesta..."
          className="w-full pl-9 pr-4 py-2.5 rounded-[14px] border border-[#e2e8f0] text-sm text-[#1A365D] placeholder-[#999999] focus:outline-none focus:border-[#F37021] focus:shadow-[0_0_0_3px_rgba(243,112,33,0.12)] transition-all bg-white"
        />
      </div>

      {/* Response list */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <p className="text-center py-10 text-[#999999] text-sm bg-white rounded-[18px] border border-[rgba(148,163,184,0.2)]">
            Sin respuestas
          </p>
        )}
        {filtered.map((r) => (
          <div key={r.id} className="bg-white rounded-[18px] border border-[rgba(148,163,184,0.2)] overflow-hidden shadow-[0_2px_8px_rgba(15,23,42,0.05)]">
            <button
              className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-[rgba(243,112,33,0.02)] transition-colors"
              onClick={() => setExpanded(expanded === r.id ? null : r.id)}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#1A365D] flex items-center justify-center text-white text-xs font-bold flex-shrink-0 uppercase">
                  {r.attendee?.fullName
                    ? r.attendee.fullName.split(' ').slice(0, 2).map((w) => w[0]).join('')
                    : '#'}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#1A365D]">
                    {r.attendee?.fullName ?? `Participante #${r.attendeeId}`}
                  </p>
                  <p className="text-xs text-[#999999]">
                    {r.attendee?.documentNumber && <span className="mr-2">CC: {r.attendee.documentNumber}</span>}
                    {new Date(r.updatedAt).toLocaleString('es-CO')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                  r.isCompleted ? 'bg-green-100 text-green-700' : 'bg-amber-50 text-amber-600'
                }`}>
                  {r.isCompleted ? 'Completada' : 'En progreso'}
                </span>
                <svg
                  className={`w-4 h-4 text-[#999999] transition-transform ${expanded === r.id ? 'rotate-180' : ''}`}
                  fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </button>

            {expanded === r.id && (
              <div className="px-5 pb-5 border-t border-[rgba(148,163,184,0.12)] pt-4">
                {allQuestions.length === 0 ? (
                  <pre className="text-xs text-[#666666] whitespace-pre-wrap">{JSON.stringify(r.answers, null, 2)}</pre>
                ) : (
                  <div className="space-y-3">
                    {allQuestions.map((q) => {
                      const val = r.answers[q.id];
                      const display = Array.isArray(val) ? val.join(', ') : (val ?? '—');
                      return (
                        <div key={q.id} className="grid grid-cols-[1fr_1.2fr] gap-3 text-sm">
                          <p className="text-[#666666]">{q.label}</p>
                          <p className="text-[#1A365D] font-medium">{String(display)}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
