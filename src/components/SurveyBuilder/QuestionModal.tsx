import { useState, useEffect } from 'react';
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import type { SurveyQuestion, SurveyQuestionType, SurveyOption } from '../../types';

interface QuestionModalProps {
  open: boolean;
  initial: SurveyQuestion | null;
  allQuestions: SurveyQuestion[];
  onSave: (q: SurveyQuestion) => void;
  onClose: () => void;
}

const TYPES: { value: SurveyQuestionType; label: string }[] = [
  { value: 'rating', label: 'Calificación (rating)' },
  { value: 'radio', label: 'Opción única (radio)' },
  { value: 'select', label: 'Listado desplegable (select)' },
  { value: 'checkbox', label: 'Opción múltiple (checkbox)' },
  { value: 'text', label: 'Texto corto' },
  { value: 'textarea', label: 'Texto largo' },
  { value: 'email', label: 'Correo electrónico' },
  { value: 'date', label: 'Fecha' },
  { value: 'number', label: 'Número' },
  { value: 'file', label: 'Archivo' },
  { value: 'signature', label: 'Firma' },
];

const HAS_OPTIONS: SurveyQuestionType[] = ['radio', 'select', 'checkbox'];
const HAS_RANGE: SurveyQuestionType[] = ['rating'];

function emptyQuestion(): SurveyQuestion {
  return { id: crypto.randomUUID(), label: '', type: 'text', required: false };
}

const INPUT_CLS =
  'w-full rounded-[12px] border border-[#e2e8f0] px-3 py-2.5 text-sm text-[#1A365D] placeholder-[#999999] focus:outline-none focus:border-[#F37021] focus:shadow-[0_0_0_3px_rgba(243,112,33,0.12)] transition-all';
const LABEL_CLS = 'block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#999999] mb-1.5';

export function QuestionModal({ open, initial, allQuestions, onSave, onClose }: QuestionModalProps) {
  const [q, setQ] = useState<SurveyQuestion>(initial ?? emptyQuestion());
  const [optionInput, setOptionInput] = useState('');

  useEffect(() => {
    setQ(initial ?? emptyQuestion());
    setOptionInput('');
  }, [initial, open]);

  function update(patch: Partial<SurveyQuestion>) {
    setQ((prev) => ({ ...prev, ...patch }));
  }

  function addOption() {
    const trimmed = optionInput.trim();
    if (!trimmed) return;
    const opt: SurveyOption = { label: trimmed, value: trimmed.toLowerCase().replace(/\s+/g, '_') };
    update({ options: [...(q.options ?? []), opt] });
    setOptionInput('');
  }

  function removeOption(idx: number) {
    update({ options: q.options?.filter((_, i) => i !== idx) });
  }

  function handleSave() {
    if (!(q.label ?? '').trim()) return;
    onSave(q);
  }

  const otherQuestions = allQuestions.filter((x) => x.id !== q.id);

  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4 overflow-y-auto">
        <DialogPanel className="bg-white rounded-[20px] shadow-[0_20px_60px_rgba(15,23,42,0.18)] p-6 w-full max-w-lg animate-float-in my-4">
          <DialogTitle className="text-base font-bold text-[#1A365D] mb-5">
            {initial ? 'Editar pregunta' : 'Nueva pregunta'}
          </DialogTitle>

          <div className="space-y-4">
            {/* Label */}
            <div>
              <label className={LABEL_CLS}>Texto de la pregunta *</label>
              <textarea
                rows={2}
                className={INPUT_CLS + ' resize-none'}
                placeholder="¿Cómo calificarías...?"
                value={q.label ?? ''}
                onChange={(e) => update({ label: e.target.value })}
              />
            </div>

            {/* Placeholder */}
            {['text', 'textarea', 'email', 'number'].includes(q.type) && (
              <div>
                <label className={LABEL_CLS}>Placeholder (opcional)</label>
                <input
                  type="text"
                  className={INPUT_CLS}
                  placeholder="Ej: Ingrese su respuesta..."
                  value={q.placeholder ?? ''}
                  onChange={(e) => update({ placeholder: e.target.value || undefined })}
                />
              </div>
            )}

            {/* Tipo */}
            <div>
              <label className={LABEL_CLS}>Tipo</label>
              <select
                className={INPUT_CLS}
                value={q.type}
                onChange={(e) => update({ type: e.target.value as SurveyQuestionType, options: undefined })}
              >
                {TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            {/* Opciones (radio / checkbox) */}
            {HAS_OPTIONS.includes(q.type) && (
              <div>
                <label className={LABEL_CLS}>Opciones</label>
                <div className="space-y-2 mb-2">
                  {(q.options ?? []).map((opt, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="flex-1 text-sm text-[#1A365D] bg-[#F7F8F9] rounded-lg px-3 py-2 border border-[#e2e8f0]">
                        {opt.label}
                      </span>
                      <button
                        onClick={() => removeOption(i)}
                        className="text-[#dc2626] hover:bg-red-50 p-1.5 rounded-lg transition-colors"
                        title="Eliminar"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    className={INPUT_CLS}
                    placeholder="Nueva opción..."
                    value={optionInput}
                    onChange={(e) => setOptionInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addOption())}
                  />
                  <button
                    onClick={addOption}
                    className="px-3 py-2 bg-[#F37021] text-white rounded-xl text-sm font-semibold hover:-translate-y-0.5 transition-all shadow-[0_2px_8px_rgba(243,112,33,0.35)]"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* Rango (rating) */}
            {HAS_RANGE.includes(q.type) && (
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={LABEL_CLS}>Mín</label>
                  <input type="number" className={INPUT_CLS} value={q.min ?? 1}
                    onChange={(e) => update({ min: Number(e.target.value) })} />
                </div>
                <div>
                  <label className={LABEL_CLS}>Máx</label>
                  <input type="number" className={INPUT_CLS} value={q.max ?? 5}
                    onChange={(e) => update({ max: Number(e.target.value) })} />
                </div>
                <div>
                  <label className={LABEL_CLS}>Paso</label>
                  <input type="number" className={INPUT_CLS} value={q.step ?? 1}
                    onChange={(e) => update({ step: Number(e.target.value) })} />
                </div>
              </div>
            )}

            {/* Dependencia */}
            {otherQuestions.length > 0 && (
              <div>
                <label className={LABEL_CLS}>Dependencia (opcional)</label>
                <div className="grid grid-cols-1 gap-2">
                  <select
                    className={INPUT_CLS}
                    value={q.dependency?.parentQuestionId ?? ''}
                    onChange={(e) =>
                      update({
                        dependency: e.target.value
                          ? { parentQuestionId: e.target.value, triggerValue: q.dependency?.triggerValue ?? '' }
                          : undefined,
                      })
                    }
                  >
                    <option value="">Sin dependencia</option>
                    {otherQuestions.map((oq) => (
                      <option key={oq.id} value={oq.id}>{oq.label || `[${oq.id.slice(0, 8)}]`}</option>
                    ))}
                  </select>
                  {q.dependency?.parentQuestionId && (
                    <input
                      type="text"
                      className={INPUT_CLS}
                      placeholder="Valor disparador (ej: si, true, 5...)"
                      value={q.dependency.triggerValue}
                      onChange={(e) =>
                        update({ dependency: { ...q.dependency!, triggerValue: e.target.value } })
                      }
                    />
                  )}
                </div>
              </div>
            )}

            {/* Requerida */}
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={q.required ?? false}
                onChange={(e) => update({ required: e.target.checked })}
                className="w-4 h-4 accent-[#F37021]"
              />
              <span className="text-sm text-[#1A365D]">Pregunta obligatoria</span>
            </label>
          </div>

          <div className="flex gap-3 justify-end mt-6">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#e2e8f0] text-sm font-medium text-[#666666] hover:border-[#1A365D] hover:text-[#1A365D] transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={!(q.label ?? '').trim()}
              className="px-4 py-2 rounded-xl bg-[#F37021] text-white text-sm font-bold shadow-[0_4px_12px_rgba(243,112,33,0.35)] hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0"
            >
              {initial ? 'Guardar cambios' : 'Agregar pregunta'}
            </button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
