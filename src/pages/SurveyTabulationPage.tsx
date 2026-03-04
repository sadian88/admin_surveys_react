import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Masonry from 'react-masonry-css';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { getSurvey, getSurveyResponses } from '../api/survey.api';
import { useAdmin } from '../hooks/useAdmin';
import type { Survey, SurveyQuestion, SurveyResponse } from '../types';

const COLORS = ['#F37021', '#00ADEF', '#1A365D', '#f59e0b', '#10b981', '#8b5cf6', '#ef4444'];

// ─── Aggregation helpers ──────────────────────────────────────────────────────

type NumericStats = {
  kind: 'numeric';
  average: number;
  min: number;
  max: number;
  distribution: { label: string; count: number }[];
  answered: number;
};

type CategoricalStats = {
  kind: 'categorical';
  counts: { label: string; count: number; pct: number }[];
  answered: number;
};

type TextStats = {
  kind: 'text';
  values: string[];
  answered: number;
};

type FileStats = {
  kind: 'file';
  answered: number;
  total: number;
};

type QuestionStats = NumericStats | CategoricalStats | TextStats | FileStats;

function aggregateQuestion(
  question: SurveyQuestion,
  responses: SurveyResponse[],
): QuestionStats {
  const total = responses.length;
  const type = question.type;

  // ── Numeric types (rating, number) ───────────────────────────────────────
  if (type === 'rating' || type === 'number') {
    const nums: number[] = [];
    for (const r of responses) {
      const raw = r.answers[question.id];
      if (raw !== undefined && raw !== null && raw !== '') {
        const n = Number(raw);
        if (!isNaN(n)) nums.push(n);
      }
    }
    if (nums.length === 0) {
      return { kind: 'numeric', average: 0, min: 0, max: 0, distribution: [], answered: 0 };
    }
    const min = Math.min(...nums);
    const max = Math.max(...nums);
    const average = nums.reduce((a, b) => a + b, 0) / nums.length;

    // Build distribution buckets
    const buckets: Record<string, number> = {};
    for (const n of nums) {
      const key = String(n);
      buckets[key] = (buckets[key] ?? 0) + 1;
    }
    // Sort buckets numerically
    const distribution = Object.entries(buckets)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([label, count]) => ({ label, count }));

    return { kind: 'numeric', average, min, max, distribution, answered: nums.length };
  }

  // ── Checkbox (array answers) ───────────────────────────────────────────────
  if (type === 'checkbox') {
    const counts: Record<string, number> = {};
    let answered = 0;
    for (const r of responses) {
      const raw = r.answers[question.id];
      if (Array.isArray(raw) && raw.length > 0) {
        answered++;
        for (const opt of raw as string[]) {
          counts[opt] = (counts[opt] ?? 0) + 1;
        }
      }
    }
    const sorted = Object.entries(counts)
      .sort(([, a], [, b]) => b - a)
      .map(([label, count]) => ({ label, count, pct: answered > 0 ? Math.round((count / answered) * 100) : 0 }));
    return { kind: 'categorical', counts: sorted, answered };
  }

  // ── Categorical types (radio, select) ─────────────────────────────────────
  if (type === 'radio' || type === 'select') {
    const counts: Record<string, number> = {};
    let answered = 0;
    for (const r of responses) {
      const raw = r.answers[question.id];
      if (raw !== undefined && raw !== null && String(raw).trim() !== '') {
        answered++;
        const key = String(raw);
        counts[key] = (counts[key] ?? 0) + 1;
      }
    }
    const sorted = Object.entries(counts)
      .sort(([, a], [, b]) => b - a)
      .map(([label, count]) => ({ label, count, pct: answered > 0 ? Math.round((count / answered) * 100) : 0 }));
    return { kind: 'categorical', counts: sorted, answered };
  }

  // ── File / Signature ───────────────────────────────────────────────────────
  if (type === 'file' || type === 'signature') {
    let answered = 0;
    for (const r of responses) {
      const raw = r.answers[question.id];
      if (raw !== undefined && raw !== null && String(raw).trim() !== '') answered++;
    }
    return { kind: 'file', answered, total };
  }

  // ── Text types (text, textarea, email, date) ───────────────────────────────
  const values: string[] = [];
  for (const r of responses) {
    const raw = r.answers[question.id];
    if (raw !== undefined && raw !== null && String(raw).trim() !== '') {
      values.push(String(raw));
    }
  }
  return { kind: 'text', values, answered: values.length };
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function NumericChart({ stats, question }: { stats: NumericStats; question: SurveyQuestion }) {
  if (stats.answered === 0) return <EmptyState />;
  return (
    <div className="space-y-4">
      {/* Summary chips */}
      <div className="flex gap-3 flex-wrap">
        {[
          { label: 'Promedio', value: stats.average.toFixed(1) },
          { label: 'Mínimo', value: String(stats.min) },
          { label: 'Máximo', value: String(stats.max) },
        ].map((chip) => (
          <div key={chip.label} className="bg-[#F7F8F9] rounded-xl px-4 py-2 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#999999]">{chip.label}</p>
            <p className="text-xl font-bold text-[#1A365D]">{chip.value}</p>
          </div>
        ))}
        {question.type === 'rating' && (
          <div className="bg-[rgba(243,112,33,0.08)] rounded-xl px-4 py-2 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#F37021]">Puntuación</p>
            <p className="text-xl font-bold text-[#F37021]">{stats.average.toFixed(1)}</p>
          </div>
        )}
      </div>
      {/* Distribution bar chart */}
      {stats.distribution.length > 0 && (
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.distribution} barCategoryGap="20%">
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#666666' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#999999' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                cursor={{ fill: 'rgba(243,112,33,0.06)' }}
              />
              <Bar dataKey="count" name="Respuestas" radius={[6, 6, 0, 0]}>
                {stats.distribution.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CatTooltip({ active, payload }: any) {
  if (!active || !payload?.[0]) return null;
  const d = payload[0].payload as { label: string; count: number; pct: number };
  return (
    <div className="bg-white rounded-xl border border-[#e2e8f0] px-3 py-2 text-xs shadow-sm">
      <p className="font-semibold text-[#1A365D]">{d.label}</p>
      <p className="text-[#666666]">{d.count} respuestas ({d.pct}%)</p>
    </div>
  );
}

function CategoricalChart({ stats }: { stats: CategoricalStats }) {
  if (stats.answered === 0) return <EmptyState />;
  return (
    <div className="space-y-3">
      {/* Horizontal bar chart */}
      <div style={{ height: Math.max(120, stats.counts.length * 44) }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={stats.counts}
            layout="vertical"
            barCategoryGap="25%"
          >
            <XAxis type="number" tick={{ fontSize: 11, fill: '#999999' }} axisLine={false} tickLine={false} allowDecimals={false} />
            <YAxis
              type="category"
              dataKey="label"
              width={160}
              tick={{ fontSize: 11, fill: '#666666' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CatTooltip />} cursor={{ fill: 'rgba(243,112,33,0.06)' }} />
            <Bar dataKey="count" name="Respuestas" radius={[0, 6, 6, 0]}>
              {stats.counts.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      {/* Frequency table */}
      <div className="border-t border-[rgba(148,163,184,0.15)] pt-3 space-y-1.5">
        {stats.counts.map((row, i) => (
          <div key={row.label} className="flex items-center gap-3 text-xs">
            <span
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ background: COLORS[i % COLORS.length] }}
            />
            <span className="flex-1 text-[#666666] truncate">{row.label}</span>
            <span className="font-semibold text-[#1A365D] w-8 text-right">{row.count}</span>
            <span className="text-[#999999] w-10 text-right">{row.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function TextList({ stats }: { stats: TextStats }) {
  if (stats.answered === 0) return <EmptyState />;
  return (
    <ul className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
      {stats.values.map((v, i) => (
        <li
          key={i}
          className="text-sm text-[#1A365D] bg-[#F7F8F9] rounded-lg px-3 py-1.5"
        >
          {v}
        </li>
      ))}
    </ul>
  );
}

function FileProgress({ stats }: { stats: FileStats }) {
  const pct = stats.total > 0 ? Math.round((stats.answered / stats.total) * 100) : 0;
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <div className="flex-1 h-3 bg-[#e2e8f0] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full"
            style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #F37021, #00ADEF)' }}
          />
        </div>
        <span className="text-sm font-bold text-[#1A365D] w-12 text-right">{pct}%</span>
      </div>
      <p className="text-xs text-[#999999]">
        {stats.answered} de {stats.total} participantes adjuntaron archivo
      </p>
    </div>
  );
}

function EmptyState() {
  return (
    <p className="text-sm text-[#999999] italic">Sin respuestas para esta pregunta.</p>
  );
}

// ─── Question card ─────────────────────────────────────────────────────────────

const TYPE_LABELS: Record<string, string> = {
  rating: 'Calificación',
  radio: 'Opción única',
  select: 'Listado',
  checkbox: 'Múltiple',
  text: 'Texto',
  textarea: 'Texto largo',
  email: 'Email',
  date: 'Fecha',
  number: 'Número',
  file: 'Archivo',
  signature: 'Firma',
};

function QuestionCard({
  question,
  sectionTitle,
  stats,
  total,
}: {
  question: SurveyQuestion;
  sectionTitle: string;
  stats: QuestionStats;
  total: number;
}) {
  const answered = stats.answered;

  return (
    <div className="bg-white rounded-[18px] border border-[rgba(148,163,184,0.2)] shadow-[0_2px_10px_rgba(15,23,42,0.05)] overflow-hidden">
      {/* Card header */}
      <div className="px-5 pt-4 pb-3 border-b border-[rgba(148,163,184,0.12)]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[rgba(26,54,93,0.08)] text-[#1A365D]">
              {sectionTitle}
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[rgba(243,112,33,0.1)] text-[#F37021]">
              {TYPE_LABELS[question.type] ?? question.type}
            </span>
          </div>
          <span className="text-xs text-[#999999] flex-shrink-0">
            {answered} / {total} respondieron
          </span>
        </div>
        <p className="mt-2 text-sm font-semibold text-[#1A365D]">{question.label}</p>
      </div>

      {/* Chart area */}
      <div className="px-5 py-4">
        {stats.kind === 'numeric' && <NumericChart stats={stats} question={question} />}
        {stats.kind === 'categorical' && <CategoricalChart stats={stats} />}
        {stats.kind === 'text' && <TextList stats={stats} />}
        {stats.kind === 'file' && <FileProgress stats={stats} />}
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function SurveyTabulationPage() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAdmin();
  const navigate = useNavigate();

  const [survey, setSurvey] = useState<Survey | null>(null);
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token || !id) return;
    const surveyId = Number(id);
    Promise.all([getSurvey(surveyId, token), getSurveyResponses(surveyId, token)])
      .then(([s, r]) => { setSurvey(s); setResponses(r); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id, token]);

  // Flatten all questions with their section title
  const allQuestions = useMemo((): { question: SurveyQuestion; sectionTitle: string }[] => {
    if (!survey?.config?.sections) return [];
    return survey.config.sections.flatMap((sec) =>
      sec.questions.map((q) => ({ question: q, sectionTitle: sec.title })),
    );
  }, [survey]);

  // Aggregate stats per question
  const statsMap = useMemo((): Map<string, QuestionStats> => {
    const map = new Map<string, QuestionStats>();
    for (const { question } of allQuestions) {
      map.set(question.id, aggregateQuestion(question, responses));
    }
    return map;
  }, [allQuestions, responses]);

  const completed = responses.filter((r) => r.isCompleted).length;
  const inProgress = responses.length - completed;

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
          <h1 className="text-2xl font-bold text-[#1A365D]">Tabulación</h1>
          <p className="text-sm text-[#666666] mt-0.5">{survey?.title}</p>
        </div>
        <Link
          to={`/surveys/${id}/responses`}
          className="flex-shrink-0 text-sm font-semibold text-[#F37021] hover:underline mt-7"
        >
          Ver respuestas individuales →
        </Link>
      </div>

      {/* Stats row */}
      <div className="flex gap-4 flex-wrap">
        {[
          { label: 'Total', value: responses.length },
          { label: 'Completadas', value: completed },
          { label: 'En progreso', value: inProgress },
        ].map((s) => (
          <div
            key={s.label}
            className="bg-white rounded-[14px] border border-[rgba(148,163,184,0.2)] px-5 py-3 min-w-[120px]"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#999999]">{s.label}</p>
            <p className="text-2xl font-bold text-[#1A365D]">{s.value}</p>
          </div>
        ))}
      </div>

      {/* No responses */}
      {responses.length === 0 && (
        <div className="text-center py-14 bg-white rounded-[18px] border border-[rgba(148,163,184,0.2)]">
          <p className="text-[#999999] text-sm">Aún no hay respuestas registradas para esta encuesta.</p>
        </div>
      )}

      {/* Question cards — masonry grid */}
      {allQuestions.length > 0 && (
        <Masonry
          breakpointCols={{ default: 3, 1280: 3, 1024: 2, 640: 1 }}
          className="flex -ml-4 w-auto"
          columnClassName="pl-4 bg-clip-padding"
        >
          {allQuestions.map(({ question, sectionTitle }) => {
            const stats = statsMap.get(question.id);
            if (!stats) return null;
            return (
              <div key={question.id} className="mb-4">
                <QuestionCard
                  question={question}
                  sectionTitle={sectionTitle}
                  stats={stats}
                  total={responses.length}
                />
              </div>
            );
          })}
        </Masonry>
      )}
    </div>
  );
}
