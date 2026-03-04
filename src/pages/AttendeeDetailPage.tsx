import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getAttendee } from '../api/attendee.api';
import { useAdmin } from '../hooks/useAdmin';
import type { Attendee } from '../types';

export function AttendeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAdmin();
  const navigate = useNavigate();
  const [attendee, setAttendee] = useState<Attendee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token || !id) return;
    getAttendee(Number(id), token)
      .then(setAttendee)
      .catch(() => setError('No se pudo cargar el participante'))
      .finally(() => setLoading(false));
  }, [id, token]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-8 h-8 border-4 border-[#F37021] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !attendee) {
    return <p className="text-sm text-[#dc2626]">{error || 'No encontrado'}</p>;
  }

  const initials = attendee.fullName.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase();

  return (
    <div className="space-y-6 animate-float-in max-w-2xl">
      <div>
        <button onClick={() => navigate('/attendees')} className="text-sm text-[#666666] hover:text-[#F37021] flex items-center gap-1 mb-1 transition-colors">
          ← Volver
        </button>
        <h1 className="text-2xl font-bold text-[#1A365D]">Participante</h1>
      </div>

      {/* Profile card */}
      <div className="bg-white rounded-[20px] border border-[rgba(148,163,184,0.2)] p-6 shadow-[0_2px_12px_rgba(15,23,42,0.06)]">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-[#1A365D] flex items-center justify-center text-white text-lg font-bold flex-shrink-0">
            {initials}
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#1A365D]">{attendee.fullName}</h2>
            <p className="text-sm text-[#666666] font-mono">{attendee.documentNumber}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <InfoRow label="Estado NFC">
            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
              attendee.nfcStatus === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-[#F7F8F9] text-[#999999]'
            }`}>
              {attendee.nfcStatus === 'ACTIVE' ? 'Activo' : 'Inactivo'}
            </span>
          </InfoRow>
          <InfoRow label="NFC UID">
            <span className="font-mono text-xs text-[#666666]">{attendee.nfcUid ?? '—'}</span>
          </InfoRow>
          <InfoRow label="Progreso encuesta">
            <div className="flex items-center gap-2">
              <div className="w-24 h-2 bg-[#e2e8f0] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${attendee.surveyProgress}%`, background: 'linear-gradient(90deg, #F37021, #00ADEF)' }}
                />
              </div>
              <span className="text-sm font-semibold text-[#1A365D]">{attendee.surveyProgress}%</span>
            </div>
          </InfoRow>
          <InfoRow label="Registrado el">
            <span className="text-sm text-[#666666]">{new Date(attendee.createdAt).toLocaleDateString('es-CO')}</span>
          </InfoRow>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#999999] mb-1">{label}</p>
      {children}
    </div>
  );
}
