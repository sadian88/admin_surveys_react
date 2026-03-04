import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getRegistration, updateRegistration, deleteRegistration } from '../api/registration.api';
import { useAdmin } from '../hooks/useAdmin';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { Registration, DocumentType, GenderType } from '../types';

const INPUT_CLS =
  'w-full rounded-[14px] border border-[#e2e8f0] px-3 py-2.5 text-sm text-[#1A365D] placeholder-[#999999] focus:outline-none focus:border-[#F37021] focus:shadow-[0_0_0_3px_rgba(243,112,33,0.12)] transition-all bg-white';
const LABEL_CLS = 'block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#999999] mb-1.5';

const DOC_TYPES: DocumentType[] = ['IDENTIDAD', 'CEDULA', 'PASAPORTE', 'PEP'];
const GENDERS: GenderType[] = ['FEMENINO', 'MASCULINO', 'OTRO'];

export function RegistrationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAdmin();
  const navigate = useNavigate();

  const [form, setForm] = useState<Partial<Registration>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!token || !id) return;
    getRegistration(Number(id), token)
      .then(setForm)
      .catch(() => setError('No se pudo cargar el registro'))
      .finally(() => setLoading(false));
  }, [id, token]);

  function field(key: keyof Registration) {
    return {
      value: (form[key] as string) ?? '',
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
      const updated = await updateRegistration(Number(id), form, token);
      setForm(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError('No se pudo guardar');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!token || !id) return;
    try {
      await deleteRegistration(Number(id), token);
      navigate('/registrations');
    } catch {
      setError('No se pudo eliminar');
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

  return (
    <div className="space-y-6 animate-float-in max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <button onClick={() => navigate('/registrations')} className="text-sm text-[#666666] hover:text-[#F37021] flex items-center gap-1 mb-1 transition-colors">
            ← Volver
          </button>
          <h1 className="text-2xl font-bold text-[#1A365D]">
            {form.firstName} {form.lastName}
          </h1>
          <p className="text-sm text-[#999999] mt-1">{form.documentType} {form.documentNumber}</p>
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
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>

      {error && <p className="text-sm text-[#dc2626] bg-red-50 rounded-xl px-4 py-2.5">{error}</p>}
      {saved && <p className="text-sm text-green-600 bg-green-50 rounded-xl px-4 py-2.5">Cambios guardados correctamente</p>}

      {/* Form */}
      <div className="bg-white rounded-[20px] border border-[rgba(148,163,184,0.2)] p-6 space-y-6">
        <section>
          <h2 className="text-sm font-bold text-[#1A365D] mb-4 pb-2 border-b border-[rgba(148,163,184,0.15)]">Identificación</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLS}>Primer nombre</label>
              <input type="text" className={INPUT_CLS} {...field('firstName')} />
            </div>
            <div>
              <label className={LABEL_CLS}>Segundo nombre</label>
              <input type="text" className={INPUT_CLS} {...field('middleName')} />
            </div>
            <div>
              <label className={LABEL_CLS}>Apellidos</label>
              <input type="text" className={INPUT_CLS} {...field('lastName')} />
            </div>
            <div>
              <label className={LABEL_CLS}>Tipo de documento</label>
              <select className={INPUT_CLS} {...field('documentType')}>
                {DOC_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Número de documento</label>
              <input type="text" className={INPUT_CLS} {...field('documentNumber')} />
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-sm font-bold text-[#1A365D] mb-4 pb-2 border-b border-[rgba(148,163,184,0.15)]">Datos biográficos</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLS}>Nacionalidad</label>
              <input type="text" className={INPUT_CLS} {...field('nationality')} />
            </div>
            <div>
              <label className={LABEL_CLS}>Fecha de nacimiento</label>
              <input type="date" className={INPUT_CLS} {...field('birthDate')} />
            </div>
            <div>
              <label className={LABEL_CLS}>Edad</label>
              <input type="number" className={INPUT_CLS} {...field('age')} />
            </div>
            <div>
              <label className={LABEL_CLS}>Género</label>
              <select className={INPUT_CLS} {...field('gender')}>
                <option value="">Sin especificar</option>
                {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-sm font-bold text-[#1A365D] mb-4 pb-2 border-b border-[rgba(148,163,184,0.15)]">Contacto</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLS}>Correo electrónico</label>
              <input type="email" className={INPUT_CLS} {...field('email')} />
            </div>
            <div>
              <label className={LABEL_CLS}>Teléfono principal</label>
              <input type="tel" className={INPUT_CLS} {...field('phonePrimary')} />
            </div>
            <div>
              <label className={LABEL_CLS}>Teléfono secundario</label>
              <input type="tel" className={INPUT_CLS} {...field('phoneSecondary')} />
            </div>
            <div>
              <label className={LABEL_CLS}>Dirección</label>
              <input type="text" className={INPUT_CLS} {...field('address')} />
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-sm font-bold text-[#1A365D] mb-4 pb-2 border-b border-[rgba(148,163,184,0.15)]">Emprendimiento</h2>
          <div>
            <label className={LABEL_CLS}>Nombre del emprendimiento</label>
            <input type="text" className={INPUT_CLS} {...field('ventureName')} />
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Eliminar registro"
        message={`¿Eliminar el registro de "${form.firstName} ${form.lastName}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
