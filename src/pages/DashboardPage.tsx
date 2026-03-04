import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStats } from '../api/dashboard.api';
import { getSurveys } from '../api/survey.api';
import { useAdmin } from '../hooks/useAdmin';
import { StatCard } from '../components/StatCard';
import type { DashboardStats, Survey } from '../types';

export function DashboardPage() {
  const { token } = useAdmin();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    Promise.all([getStats(token), getSurveys(token)])
      .then(([s, sv]) => {
        setStats(s);
        setSurveys(sv.filter((x) => x.isActive));
      })
      .catch(() => setError('No se pudo cargar el dashboard'))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-8 h-8 border-4 border-[#F37021] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-[#dc2626]">{error}</p>;
  }

  return (
    <div className="space-y-8 animate-float-in">
      <div>
        <h1 className="text-2xl font-bold text-[#1A365D]">Dashboard</h1>
        <p className="text-sm text-[#666666] mt-1">Resumen general del sistema</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard
          label="Total registros"
          value={stats?.totalStudents ?? 0}
          color="#F37021"
          icon={
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
        />
        <StatCard
          label="NFC activos"
          value={stats?.activeNfcs ?? 0}
          color="#00ADEF"
          icon={
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.14 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
            </svg>
          }
        />
        <StatCard
          label="Asistencias hoy"
          value={stats?.attendanceToday ?? 0}
          color="#1A365D"
          icon={
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          }
        />
        <StatCard
          label="Progreso promedio encuestas"
          value={`${Math.round(stats?.avgSurveyProgress ?? 0)}%`}
          color="#F37021"
          icon={
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
        />
        <StatCard
          label="Tasa de asistencia"
          value={`${Math.round(stats?.attendanceRate ?? 0)}%`}
          color="#00ADEF"
          icon={
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          }
        />
      </div>

      {/* Active surveys */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-[#1A365D]">Encuestas activas</h2>
          <Link to="/surveys" className="text-sm text-[#F37021] hover:underline font-medium">
            Ver todas →
          </Link>
        </div>
        {surveys.length === 0 ? (
          <p className="text-sm text-[#999999] bg-white rounded-xl p-4 border border-[rgba(148,163,184,0.2)]">
            No hay encuestas activas
          </p>
        ) : (
          <div className="space-y-3">
            {surveys.map((s) => (
              <div
                key={s.id}
                className="bg-white rounded-[16px] border border-[rgba(148,163,184,0.2)] px-5 py-4 flex items-center justify-between"
              >
                <div>
                  <p className="font-semibold text-[#1A365D] text-sm">{s.title}</p>
                  <p className="text-xs text-[#999999] mt-0.5">
                    {s.config?.sections?.length ?? 0} sección(es)
                  </p>
                </div>
                <Link
                  to={`/surveys/${s.id}/responses`}
                  className="text-xs font-semibold text-[#F37021] hover:underline"
                >
                  Ver respuestas →
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
