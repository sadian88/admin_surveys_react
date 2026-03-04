import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAttendees, createAttendee } from '../api/attendee.api';
import { useAdmin } from '../hooks/useAdmin';
import { DataTable, type Column } from '../components/DataTable';
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import type { Attendee } from '../types';

const INPUT_CLS =
  'w-full rounded-[14px] border border-[#e2e8f0] px-3 py-2.5 text-sm text-[#1A365D] placeholder-[#999999] focus:outline-none focus:border-[#F37021] focus:shadow-[0_0_0_3px_rgba(243,112,33,0.12)] transition-all bg-white';
const LABEL_CLS = 'block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#999999] mb-1.5';

export function AttendeesPage() {
  const { token } = useAdmin();
  const navigate = useNavigate();
  const [data, setData] = useState<Attendee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create modal
  const [showCreate, setShowCreate] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newDocument, setNewDocument] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  useEffect(() => {
    if (!token) return;
    getAttendees(token)
      .then(setData)
      .catch(() => setError('No se pudieron cargar los participantes'))
      .finally(() => setLoading(false));
  }, [token]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !newFullName.trim() || !newDocument.trim()) return;
    setCreating(true);
    setCreateError('');
    try {
      const created = await createAttendee(
        { fullName: newFullName.trim(), documentNumber: newDocument.trim() },
        token,
      );
      setData((prev) => [created, ...prev]);
      setShowCreate(false);
      setNewFullName('');
      setNewDocument('');
    } catch {
      setCreateError('No se pudo crear el participante. Verifique que el documento no esté ya registrado.');
    } finally {
      setCreating(false);
    }
  }

  const columns: Column<Attendee>[] = [
    {
      key: 'name',
      header: 'Nombre',
      render: (a) => <span className="font-medium">{a.fullName}</span>,
    },
    {
      key: 'doc',
      header: 'Documento',
      render: (a) => <span className="font-mono text-xs">{a.documentNumber}</span>,
    },
    {
      key: 'nfc',
      header: 'NFC',
      searchable: false,
      render: (a) => (
        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
          a.nfcStatus === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-[#F7F8F9] text-[#999999]'
        }`}>
          {a.nfcStatus === 'ACTIVE' ? 'Activo' : 'Inactivo'}
        </span>
      ),
    },
    {
      key: 'progress',
      header: 'Progreso',
      searchable: false,
      render: (a) => (
        <div className="flex items-center gap-2">
          <div className="h-1.5 bg-[#e2e8f0] rounded-full overflow-hidden w-20">
            <div
              className="h-full rounded-full"
              style={{ width: `${a.surveyProgress}%`, background: 'linear-gradient(90deg, #F37021, #00ADEF)' }}
            />
          </div>
          <span className="text-xs text-[#666666]">{a.surveyProgress}%</span>
        </div>
      ),
    },
    {
      key: 'uid',
      header: 'NFC UID',
      render: (a) => <span className="font-mono text-xs text-[#999999]">{a.nfcUid ?? '—'}</span>,
    },
  ];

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
          <h1 className="text-2xl font-bold text-[#1A365D]">Participantes</h1>
          <p className="text-sm text-[#666666] mt-1">{data.length} participante{data.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 bg-[#F37021] text-white px-4 py-2.5 rounded-2xl text-sm font-bold shadow-[0_4px_14px_rgba(243,112,33,0.4)] hover:-translate-y-0.5 transition-all"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nuevo participante
        </button>
      </div>

      {error && <p className="text-sm text-[#dc2626]">{error}</p>}

      <DataTable
        data={data}
        columns={columns}
        rowKey={(a) => a.id}
        searchPlaceholder="Buscar por nombre o documento..."
        onRowClick={(a) => navigate(`/attendees/${a.id}`)}
        emptyMessage="Sin participantes"
      />

      {/* Create modal */}
      <Dialog open={showCreate} onClose={() => setShowCreate(false)} className="relative z-50">
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="bg-white rounded-[20px] shadow-[0_20px_60px_rgba(15,23,42,0.18)] p-6 w-full max-w-sm animate-float-in">
            <DialogTitle className="text-base font-bold text-[#1A365D] mb-5">Nuevo participante</DialogTitle>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className={LABEL_CLS}>Nombre completo *</label>
                <input
                  type="text"
                  className={INPUT_CLS}
                  placeholder="Ej: María García"
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Número de documento *</label>
                <input
                  type="text"
                  className={INPUT_CLS}
                  placeholder="Ej: 1234567890"
                  value={newDocument}
                  onChange={(e) => setNewDocument(e.target.value)}
                  required
                />
              </div>
              {createError && (
                <p className="text-xs text-[#dc2626] bg-red-50 rounded-xl px-3 py-2">{createError}</p>
              )}
              <div className="flex gap-3 justify-end pt-1">
                <button
                  type="button"
                  onClick={() => { setShowCreate(false); setCreateError(''); }}
                  className="px-4 py-2 rounded-xl border border-[#e2e8f0] text-sm text-[#666666] hover:border-[#1A365D] hover:text-[#1A365D] transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 bg-[#F37021] text-white rounded-2xl text-sm font-bold shadow-[0_4px_12px_rgba(243,112,33,0.35)] hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:translate-y-0"
                >
                  {creating ? 'Creando...' : 'Crear'}
                </button>
              </div>
            </form>
          </DialogPanel>
        </div>
      </Dialog>
    </div>
  );
}
