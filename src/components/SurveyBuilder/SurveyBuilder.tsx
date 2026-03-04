import type { SurveyConfig, SurveyQuestion, SurveySection } from '../../types';
import { SectionCard } from './SectionCard';

interface SurveyBuilderProps {
  config: SurveyConfig;
  onChange: (config: SurveyConfig) => void;
}

export function SurveyBuilder({ config, onChange }: SurveyBuilderProps) {
  const allQuestions: SurveyQuestion[] = config.sections.flatMap((s) => s.questions);

  function updateSection(index: number, updated: SurveySection) {
    const sections = config.sections.map((s, i) => (i === index ? updated : s));
    onChange({ sections });
  }

  function deleteSection(index: number) {
    onChange({ sections: config.sections.filter((_, i) => i !== index) });
  }

  function moveSection(index: number, dir: -1 | 1) {
    const sections = [...config.sections];
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    [sections[index], sections[target]] = [sections[target], sections[index]];
    onChange({ sections });
  }

  function addSection() {
    onChange({
      sections: [
        ...config.sections,
        { title: `Sección ${config.sections.length + 1}`, questions: [] },
      ],
    });
  }

  return (
    <div className="space-y-4">
      {config.sections.length === 0 && (
        <div className="text-center py-10 text-[#999999] text-sm bg-white rounded-[18px] border border-dashed border-[rgba(148,163,184,0.4)]">
          No hay secciones. Agrega la primera para comenzar.
        </div>
      )}

      {config.sections.map((section, si) => (
        <SectionCard
          key={si}
          section={section}
          sectionIndex={si}
          totalSections={config.sections.length}
          allQuestions={allQuestions}
          onChange={(updated) => updateSection(si, updated)}
          onDelete={() => deleteSection(si)}
          onMoveUp={() => moveSection(si, -1)}
          onMoveDown={() => moveSection(si, 1)}
        />
      ))}

      <button
        onClick={addSection}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-[18px] border border-dashed border-[rgba(26,54,93,0.3)] text-sm font-semibold text-[#1A365D] hover:border-[#F37021] hover:text-[#F37021] hover:bg-[rgba(243,112,33,0.04)] transition-colors"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Agregar sección
      </button>
    </div>
  );
}
