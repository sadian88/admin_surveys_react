import { useState } from 'react';
import type { SurveyQuestion, SurveySection } from '../../types';
import { QuestionCard } from './QuestionCard';
import { QuestionModal } from './QuestionModal';

interface SectionCardProps {
  section: SurveySection;
  sectionIndex: number;
  totalSections: number;
  allQuestions: SurveyQuestion[];
  onChange: (updated: SurveySection) => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

export function SectionCard({
  section,
  sectionIndex,
  totalSections,
  allQuestions,
  onChange,
  onDelete,
  onMoveUp,
  onMoveDown,
}: SectionCardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingQ, setEditingQ] = useState<SurveyQuestion | null>(null);

  function updateTitle(title: string) {
    onChange({ ...section, title });
  }

  function openNew() {
    setEditingQ(null);
    setModalOpen(true);
  }

  function openEdit(q: SurveyQuestion) {
    setEditingQ(q);
    setModalOpen(true);
  }

  function saveQuestion(q: SurveyQuestion) {
    const existing = section.questions.findIndex((x) => x.id === q.id);
    const updated = existing >= 0
      ? section.questions.map((x) => (x.id === q.id ? q : x))
      : [...section.questions, q];
    onChange({ ...section, questions: updated });
    setModalOpen(false);
  }

  function deleteQuestion(id: string) {
    onChange({ ...section, questions: section.questions.filter((q) => q.id !== id) });
  }

  function moveQuestion(index: number, dir: -1 | 1) {
    const qs = [...section.questions];
    const target = index + dir;
    if (target < 0 || target >= qs.length) return;
    [qs[index], qs[target]] = [qs[target], qs[index]];
    onChange({ ...section, questions: qs });
  }

  return (
    <div className="bg-white rounded-[18px] border border-[rgba(148,163,184,0.2)] shadow-[0_2px_10px_rgba(15,23,42,0.06)] overflow-hidden">
      {/* Section header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-[rgba(148,163,184,0.15)] bg-[rgba(243,112,33,0.03)]">
        <span className="text-xs font-bold text-[#F37021] bg-[rgba(243,112,33,0.12)] px-2.5 py-1 rounded-full flex-shrink-0">
          Sección {sectionIndex + 1}
        </span>
        <input
          type="text"
          value={section.title}
          onChange={(e) => updateTitle(e.target.value)}
          placeholder="Título de la sección..."
          className="flex-1 text-sm font-semibold text-[#1A365D] bg-transparent border-none outline-none placeholder-[#999999]"
        />
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={onMoveUp}
            disabled={sectionIndex === 0}
            title="Subir sección"
            className="p-1.5 rounded-lg text-[#666666] hover:bg-[rgba(243,112,33,0.08)] hover:text-[#F37021] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
            </svg>
          </button>
          <button
            onClick={onMoveDown}
            disabled={sectionIndex === totalSections - 1}
            title="Bajar sección"
            className="p-1.5 rounded-lg text-[#666666] hover:bg-[rgba(243,112,33,0.08)] hover:text-[#F37021] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <button
            onClick={onDelete}
            title="Eliminar sección"
            className="p-1.5 rounded-lg text-[#666666] hover:bg-red-50 hover:text-[#dc2626] transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Questions */}
      <div className="px-5 py-4 space-y-2">
        {section.questions.length === 0 && (
          <p className="text-sm text-[#999999] text-center py-2">Sin preguntas. Agrega la primera.</p>
        )}
        {section.questions.map((q, qi) => (
          <QuestionCard
            key={q.id}
            question={q}
            index={qi}
            total={section.questions.length}
            onEdit={() => openEdit(q)}
            onDelete={() => deleteQuestion(q.id)}
            onMoveUp={() => moveQuestion(qi, -1)}
            onMoveDown={() => moveQuestion(qi, 1)}
          />
        ))}

        <button
          onClick={openNew}
          className="w-full mt-2 flex items-center justify-center gap-2 py-2.5 rounded-[14px] border border-dashed border-[rgba(243,112,33,0.4)] text-sm font-medium text-[#F37021] hover:bg-[rgba(243,112,33,0.05)] transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Agregar pregunta
        </button>
      </div>

      <QuestionModal
        open={modalOpen}
        initial={editingQ}
        allQuestions={allQuestions}
        onSave={saveQuestion}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
