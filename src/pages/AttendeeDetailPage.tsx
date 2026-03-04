import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getAttendee, updateAttendee, deleteAttendee } from '../api/attendee.api';
import { useAdmin } from '../hooks/useAdmin';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { Attendee, NfcStatus } from '../types';

const INPUT_CLS =
  'w-full rounded-[14px] border border-[#e2e8f0] px-3 py-2.5 text-sm text-[#1A365D] placeholder-[#999999] focus:outline-none focus:border-[#F37021] focus:shadow-[0_0_0_3px_rgba(243,112,33,0.12)] transition-all bg-white';
const LABEL_CLS = 'block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#999999] mb-1.5';

export function AttendeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAdmin();
  const navigate = useNavigate();

  const [attendee, setAttendee] = useState<Attendee | null>(null);
  const [form, setForm] = useState({ fullName: '', documentNumber: '', nfcUid: '', nfcStatus: 'INACTIVE' as NfcStatus });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token || !id) return;
    getAttendee(Number(id), token)
      .then((a) => {
        setAttendee(a);
        setForm({
          fullName: a.fullName,
          documentNumber: a.documentNumber,
          nfcUid: a.nfcUid ?? '',
          nfcStatus: a.nfcStatus,
        });
      })
      .catch(() => setError('No se pudo cargar el participante'))
      .finally(() => setLoading(false));
  }, [id, token]);

  function field(key: keyof typeof form) {
    return {
      value: form[key],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        setForm((prev) => ({ ...prev, [key]: e.target.value })),
    };
  }

  async function handleSave() {
    if (!token || !id) return;
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      const payload = {
        fullName: form.fullName.trim() || undefined,
        documentNumber: form.documentNumber.trim() || undefined,
        nfcUid: form.nfcUid.trim() || undefined,
        nfcStatus: form.nfcStatus,
      };
      const updated = await updateAttendee(Number(id), payload, token);
      setAttendee(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError('No se pudo guardar los cambios');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!token || !id) return;
    try {
      await deleteAttendee(Number(id), token);
      navigate('/attendees');
    } catch {
      setError('No se pudo eliminar el participante');
      setConfirmDelete(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-8 h-8 border-4 border-[#F37021] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!attendee) {
    return <p className="text-sm text-[#dc2626]">{error || 'No encontrado'}</p>;
  }

  const initials = form.fullName.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]).join('').toUpperCase();

  return (
    <div className="space-y-6 animate-float-in max-w-2xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <button
            onClick={() => navigate('/attendees')}
            className="text-sm text-[#666666] hover:text-[#F37021] flex items-center gap-1 mb-1 transition-colors"
          >
            ← Volver
          </button>
          <h1 className="text-2xl font-bold text-[#1A365D]">Editar participante</h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setConfirmDelete(true)}
            className="px-4 py-2 rounded-xl border border-[#dc2626] text-sm font-medium text-[#dc2626] hover:bg-red-50 transition-colors"
          >
            Eliminar
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-[#F37021] text-white px-5 py-2.5 rounded-2xl text-sm font-bold shadow-[0_4px_14px_rgba(243,112,33,0.4)] hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:translate-y-0"
          >
            {saving
              ? <><div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Guardando...</>
              : 'Guardar'}
          </button>
        </div>
      </div>

      {error && <p className="text-sm text-[#dc2626] bg-red-50 rounded-xl px-4 py-2.5">{error}</p>}
      {saved && <p className="text-sm text-green-700 bg-green-50 rounded-xl px-4 py-2.5">Cambios guardados correctamente</p>}

      {/* Avatar + datos no editables */}
      <div className="bg-white rounded-[20px] border border-[rgba(148,163,184,0.2)] p-6 shadow-[0_2px_12px_rgba(15,23,42,0.06)]">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-[#1A365D] flex items-center justify-center text-white text-lg font-bold flex-shrink-0">
            {initials || '?'}
          </div>
          <div>
            <p className="text-xs text-[#999999] font-semibold uppercase tracking-wider">ID #{attendee.id}</p>
            <p className="text-xs text-[#999999] mt-0.5">
              Registrado el {new Date(attendee.createdAt).toLocaleDateString('es-CO')}
            </p>
            <div className="flex items-center gap-2 mt-1.5">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                attendee.nfcStatus === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-[#F7F8F9] text-[#999999]'
              }`}>
                NFC {attendee.nfcStatus === 'ACTIVE' ? 'Activo' : 'Inactivo'}
              </span>
              <span className="text-xs text-[#666666]">Progreso: {attendee.surveyProgress}%</span>
            </div>
          </div>
        </div>

        <div className="border-t border-[rgba(148,163,184,0.15)] pt-5 space-y-4">
          {/* Nombre */}
          <div>
            <label className={LABEL_CLS}>Nombre completo</label>
            <input type="text" className={INPUT_CLS} {...field('fullName')} />
          </div>

          {/* Documento */}
          <div>
            <label className={LABEL_CLS}>Número de documento</label>
            <input type="text" className={INPUT_CLS} {...field('documentNumber')} />
          </div>

          {/* NFC UID */}
          <div>
            <label className={LABEL_CLS}>NFC UID</label>
            <input
              type="text"
              className={INPUT_CLS}
              placeholder="Dejar vacío para quitar la tarjeta NFC"
              {...field('nfcUid')}
            />
          </div>

          {/* NFC Status */}
          <div>
            <label className={LABEL_CLS}>Estado NFC</label>
            <select className={INPUT_CLS} {...field('nfcStatus')}>
              <option value="INACTIVE">Inactivo</option>
              <option value="ACTIVE">Activo</option>
            </select>
            <p className="text-[11px] text-[#999999] mt-1.5">
              Solo se puede activar cuando el participante haya completado la encuesta.
            </p>
          </div>
        </div>
      </div>

      {/* Progreso visual */}
      <div className="bg-white rounded-[18px] border border-[rgba(148,163,184,0.2)] px-6 py-4">
        <p className={LABEL_CLS}>Progreso encuesta</p>
        <div className="flex items-center gap-3 mt-2">
          <div className="flex-1 h-2.5 bg-[#e2e8f0] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${attendee.surveyProgress}%`, background: 'linear-gradient(90deg, #F37021, #00ADEF)' }}
            />
          </div>
          <span className="text-sm font-bold text-[#1A365D] w-10 text-right">{attendee.surveyProgress}%</span>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Eliminar participante"
        message={`¿Eliminar a "${attendee.fullName}"? Se eliminarán también sus respuestas de encuesta. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
