import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getSurvey, assignSurvey } from '../api/survey.api';
import { getAttendees } from '../api/attendee.api';
import { useAdmin } from '../hooks/useAdmin';
import type { Survey, Attendee } from '../types';

export function SurveyAssignPage() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAdmin();
  const navigate = useNavigate();

  const [survey, setSurvey] = useState<Survey | null>(null);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [assigning, setAssigning] = useState(false);
  const [toast, setToast] = useState<{ message: string; ok: boolean } | null>(null);

  useEffect(() => {
    if (!token || !id) return;
    Promise.all([getSurvey(Number(id), token), getAttendees(token)])
      .then(([s, a]) => { setSurvey(s); setAttendees(a); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id, token]);

  const filtered = search.trim()
    ? attendees.filter((a) => {
        const q = search.toLowerCase();
        return a.fullName.toLowerCase().includes(q) || a.documentNumber.includes(q);
      })
    : attendees;

  const allVisibleSelected =
    filtered.length > 0 && filtered.every((a) => selectedIds.has(a.id));

  function toggleSelectAll() {
    const ids = filtered.map((a) => a.id);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (ids.every((id) => next.has(id))) ids.forEach((id) => next.delete(id));
      else ids.forEach((id) => next.add(id));
      return next;
    });
  }

  function toggleOne(attendeeId: number) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(attendeeId)) next.delete(attendeeId);
      else next.add(attendeeId);
      return next;
    });
  }

  function showToast(message: string, ok: boolean) {
    setToast({ message, ok });
    setTimeout(() => setToast(null), 3000);
  }

  async function handleAssign() {
    if (!token || !id || selectedIds.size === 0) return;
    setAssigning(true);
    try {
      const result = await assignSurvey(Number(id), Array.from(selectedIds), token);
      setSelectedIds(new Set());
      showToast(
        `${result.assigned} asignado${result.assigned !== 1 ? 's' : ''}${result.skipped ? `, ${result.skipped} ya existía${result.skipped !== 1 ? 'n' : ''}` : ''}`,
        true,
      );
    } catch {
      showToast('Error al asignar. Intenta de nuevo.', false);
    } finally {
      setAssigning(false);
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
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <button
            onClick={() => navigate('/surveys')}
            className="text-sm text-[#666666] hover:text-[#F37021] flex items-center gap-1 mb-1 transition-colors"
          >
            ← Volver
          </button>
          <h1 className="text-2xl font-bold text-[#1A365D]">Asignar participantes</h1>
          <p className="text-sm text-[#666666] mt-1 truncate max-w-md">{survey?.title}</p>
        </div>

        <button
          onClick={handleAssign}
          disabled={selectedIds.size === 0 || assigning}
          className="flex-shrink-0 flex items-center gap-2 bg-[#00ADEF] text-white px-5 py-2.5 rounded-2xl text-sm font-bold shadow-[0_4px_14px_rgba(0,173,239,0.4)] hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgba(0,173,239,0.45)] disabled:opacity-50 disabled:translate-y-0 disabled:shadow-none transition-all mt-7"
        >
          {assigning ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Asignando…
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
              {selectedIds.size > 0 ? `Asignar ${selectedIds.size}` : 'Asignar'}
            </>
          )}
        </button>
      </div>

      {/* Stats */}
      <div className="flex gap-4 flex-wrap">
        {[
          { label: 'Total participantes', value: attendees.length },
          { label: 'Seleccionados', value: selectedIds.size },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-[14px] border border-[rgba(148,163,184,0.2)] px-5 py-3 min-w-[140px]">
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#999999]">{s.label}</p>
            <p className="text-2xl font-bold text-[#1A365D]">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Search + select-all row */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999999]" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre o documento..."
            className="w-full pl-9 pr-4 py-2.5 rounded-[14px] border border-[#e2e8f0] text-sm text-[#1A365D] placeholder-[#999999] focus:outline-none focus:border-[#00ADEF] focus:shadow-[0_0_0_3px_rgba(0,173,239,0.12)] transition-all bg-white"
          />
        </div>

        <label className="flex items-center gap-2 bg-white border border-[#e2e8f0] rounded-[14px] px-4 py-2.5 cursor-pointer select-none hover:border-[#00ADEF] transition-colors flex-shrink-0">
          <input
            type="checkbox"
            checked={allVisibleSelected}
            onChange={toggleSelectAll}
            className="w-4 h-4 accent-[#00ADEF]"
          />
          <span className="text-sm text-[#1A365D] font-medium">
            Seleccionar todos ({filtered.length})
          </span>
        </label>
      </div>

      {/* Attendee grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-[18px] border border-[rgba(148,163,184,0.2)]">
          <p className="text-[#999999] text-sm">Sin resultados</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((a) => {
            const checked = selectedIds.has(a.id);
            const initials = a.fullName.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
            return (
              <label
                key={a.id}
                className={`flex items-center gap-4 bg-white rounded-[18px] border px-5 py-4 cursor-pointer select-none transition-all ${
                  checked
                    ? 'border-[#00ADEF] shadow-[0_0_0_3px_rgba(0,173,239,0.12)]'
                    : 'border-[rgba(148,163,184,0.2)] hover:border-[#00ADEF]/50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleOne(a.id)}
                  className="sr-only"
                />
                {/* Avatar */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 transition-colors ${
                  checked ? 'bg-[#00ADEF]' : 'bg-[#1A365D]'
                }`}>
                  {initials}
                </div>
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#1A365D] truncate">{a.fullName}</p>
                  <p className="text-xs text-[#999999] mt-0.5">CC: {a.documentNumber}</p>
                  {/* Progress bar */}
                  <div className="flex items-center gap-2 mt-1.5">
                    <div className="h-1 bg-[#e2e8f0] rounded-full overflow-hidden flex-1">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${a.surveyProgress}%`, background: 'linear-gradient(90deg, #F37021, #00ADEF)' }}
                      />
                    </div>
                    <span className="text-[10px] text-[#999999] flex-shrink-0">{a.surveyProgress}%</span>
                  </div>
                </div>
                {/* Checkmark */}
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                  checked ? 'bg-[#00ADEF] border-[#00ADEF]' : 'border-[#e2e8f0]'
                }`}>
                  {checked && (
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </label>
            );
          })}
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-[0_8px_30px_rgba(15,23,42,0.18)] text-white text-sm font-semibold animate-float-in ${
            toast.ok ? 'bg-[#1A365D]' : 'bg-[#dc2626]'
          }`}
        >
          {toast.ok ? (
            <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          )}
          {toast.message}
        </div>
      )}
    </div>
  );
}
