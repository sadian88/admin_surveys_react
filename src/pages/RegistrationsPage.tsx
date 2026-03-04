import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRegistrations } from '../api/registration.api';
import { useAdmin } from '../hooks/useAdmin';
import { DataTable, type Column } from '../components/DataTable';
import type { Registration } from '../types';

export function RegistrationsPage() {
  const { token } = useAdmin();
  const navigate = useNavigate();
  const [data, setData] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    getRegistrations(token)
      .then(setData)
      .catch(() => setError('No se pudieron cargar los registros'))
      .finally(() => setLoading(false));
  }, [token]);

  const columns: Column<Registration>[] = [
    {
      key: 'name',
      header: 'Nombre',
      render: (r) => `${r.firstName} ${r.middleName ?? ''} ${r.lastName}`.replace(/\s+/g, ' ').trim(),
    },
    {
      key: 'doc',
      header: 'Documento',
      render: (r) => (
        <span className="font-mono text-xs">
          {r.documentType} {r.documentNumber}
        </span>
      ),
    },
    {
      key: 'venture',
      header: 'Emprendimiento',
      render: (r) => r.ventureName,
    },
    {
      key: 'phone',
      header: 'Teléfono',
      render: (r) => r.phonePrimary,
    },
    {
      key: 'email',
      header: 'Correo',
      render: (r) => r.email ?? '—',
    },
    {
      key: 'date',
      header: 'Registro',
      searchable: false,
      render: (r) => new Date(r.createdAt).toLocaleDateString('es-CO'),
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
        <h1 className="text-2xl font-bold text-[#1A365D]">Registros</h1>
        <p className="text-sm text-[#666666] mt-1">{data.length} registro{data.length !== 1 ? 's' : ''}</p>
      </div>
      {error && <p className="text-sm text-[#dc2626]">{error}</p>}
      <DataTable
        data={data}
        columns={columns}
        rowKey={(r) => r.id}
        searchPlaceholder="Buscar por nombre, documento, correo..."
        onRowClick={(r) => navigate(`/registrations/${r.id}`)}
        emptyMessage="Sin registros"
      />
    </div>
  );
}
