interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color?: string;
}

export function StatCard({ label, value, icon, color = '#F37021' }: StatCardProps) {
  return (
    <div className="bg-white rounded-[18px] border border-[rgba(148,163,184,0.2)] p-5 flex items-center gap-4 shadow-[0_2px_12px_rgba(15,23,42,0.06)]">
      <div
        className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
        style={{ background: `${color}18` }}
      >
        <span style={{ color }}>{icon}</span>
      </div>
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#999999]">{label}</p>
        <p className="text-2xl font-bold text-[#1A365D] leading-tight mt-0.5">{value}</p>
      </div>
    </div>
  );
}
