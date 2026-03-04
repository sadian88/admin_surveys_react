import type { SurveyQuestion } from '../../types';

interface QuestionCardProps {
  question: SurveyQuestion;
  index: number;
  total: number;
  onEdit: () => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

const TYPE_LABELS: Record<string, string> = {
  rating: 'Calificación',
  radio: 'Opción única',
  select: 'Listado',
  checkbox: 'Opción múltiple',
  text: 'Texto',
  textarea: 'Texto largo',
  email: 'Email',
  date: 'Fecha',
  number: 'Número',
  file: 'Archivo',
  signature: 'Firma',
};

export function QuestionCard({ question, index, total, onEdit, onDelete, onMoveUp, onMoveDown }: QuestionCardProps) {
  return (
    <div className="flex items-center gap-3 bg-[#F7F8F9] rounded-[14px] border border-[rgba(148,163,184,0.2)] px-4 py-3 group">
      {/* Order */}
      <span className="text-[11px] font-bold text-[#999999] w-5 text-center flex-shrink-0">{index + 1}</span>

      {/* Text + type */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-[#1A365D] truncate">{question.label || '(sin texto)'}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[10px] font-semibold bg-[rgba(243,112,33,0.12)] text-[#F37021] px-2 py-0.5 rounded-full">
            {TYPE_LABELS[question.type] ?? question.type}
          </span>
          {question.dependency && (
            <span className="text-[10px] text-[#999999]">Condicional</span>
          )}
          {question.required && (
            <span className="text-[10px] text-[#dc2626]">Requerida</span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={onMoveUp}
          disabled={index === 0}
          title="Subir"
          className="p-1.5 rounded-lg text-[#666666] hover:bg-white hover:text-[#1A365D] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 15l7-7 7 7" />
          </svg>
        </button>
        <button
          onClick={onMoveDown}
          disabled={index === total - 1}
          title="Bajar"
          className="p-1.5 rounded-lg text-[#666666] hover:bg-white hover:text-[#1A365D] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        <button
          onClick={onEdit}
          title="Editar"
          className="p-1.5 rounded-lg text-[#666666] hover:bg-white hover:text-[#1A365D] transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button
          onClick={onDelete}
          title="Eliminar"
          className="p-1.5 rounded-lg text-[#666666] hover:bg-red-50 hover:text-[#dc2626] transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}
