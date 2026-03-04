import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAttendees } from '../api/attendee.api';
import { useAdmin } from '../hooks/useAdmin';
import { DataTable, type Column } from '../components/DataTable';
import type { Attendee } from '../types';

export function AttendeesPage() {
  const { token } = useAdmin();
  const navigate = useNavigate();
  const [data, setData] = useState<Attendee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    getAttendees(token)
      .then(setData)
      .catch(() => setError('No se pudieron cargar los participantes'))
      .finally(() => setLoading(false));
  }, [token]);

  const columns: Column<Attendee>[] = [
    {
      key: 'name',
      header: 'Nombre',
      render: (a) => a.fullName,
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
        <span
          className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
            a.nfcStatus === 'ACTIVE'
              ? 'bg-green-100 text-green-700'
              : 'bg-[#F7F8F9] text-[#999999]'
          }`}
        >
          {a.nfcStatus === 'ACTIVE' ? 'Activo' : 'Inactivo'}
        </span>
      ),
    },
    {
      key: 'progress',
      header: 'Progreso encuesta',
      searchable: false,
      render: (a) => (
        <div className="flex items-center gap-2">
          <div className="flex-1 h-1.5 bg-[#e2e8f0] rounded-full overflow-hidden w-20">
            <div
              className="h-full rounded-full"
              style={{
                width: `${a.surveyProgress}%`,
                background: 'linear-gradient(90deg, #F37021, #00ADEF)',
              }}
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
      <div>
        <h1 className="text-2xl font-bold text-[#1A365D]">Participantes</h1>
        <p className="text-sm text-[#666666] mt-1">{data.length} participante{data.length !== 1 ? 's' : ''}</p>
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
    </div>
  );
}
