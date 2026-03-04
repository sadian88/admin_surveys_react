import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api/auth.api';
import { useAdmin } from '../hooks/useAdmin';

export function LoginPage() {
  const { setAuth } = useAdmin();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim() || !pass.trim()) return;
    setError('');
    setLoading(true);
    try {
      const res = await login({ username: username.trim(), pass });
      setAuth(res.access_token, res.user);
      navigate('/dashboard', { replace: true });
    } catch {
      setError('Usuario o contraseña incorrectos');
    } finally {
      setLoading(false);
    }
  }

  const INPUT_CLS =
    'w-full rounded-[14px] border border-[#e2e8f0] px-[14px] py-[12px] text-sm text-[#1A365D] placeholder-[#999999] focus:outline-none focus:border-[#F37021] focus:shadow-[0_0_0_3px_rgba(243,112,33,0.15)] transition-all';
  const LABEL_CLS = 'block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#999999] mb-1.5';

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{
        background:
          'radial-gradient(760px 420px at 10% -10%, rgba(243,112,33,0.1), transparent 60%), radial-gradient(900px 520px at 95% 0%, rgba(26,54,93,0.08), transparent 65%), #F7F8F9',
      }}
    >
      <div className="w-full max-w-[420px] bg-white rounded-[22px] border border-[rgba(148,163,184,0.25)] shadow-[0_18px_40px_rgba(15,23,42,0.12)] p-8 animate-float-in">
        <div className="flex flex-col items-center mb-8">
          <img src="/logofundejar.png" alt="Fundejar" className="h-12 object-contain mb-4" />
          <h1 className="text-xl font-bold text-[#1A365D]">Panel de Administración</h1>
          <p className="text-sm text-[#666666] mt-1">Ingresa tus credenciales para continuar</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className={LABEL_CLS}>Usuario</label>
            <input
              type="text"
              className={INPUT_CLS}
              placeholder="admin"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Contraseña</label>
            <input
              type="password"
              className={INPUT_CLS}
              placeholder="••••••••"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          {error && (
            <p className="text-xs text-[#dc2626] bg-red-50 rounded-xl px-4 py-2.5">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#F37021] text-white rounded-2xl py-3 font-bold text-sm shadow-[0_4px_14px_rgba(243,112,33,0.4)] hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgba(243,112,33,0.45)] active:translate-y-0 transition-all disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-y-0"
          >
            {loading ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>
      </div>
    </div>
  );
}
