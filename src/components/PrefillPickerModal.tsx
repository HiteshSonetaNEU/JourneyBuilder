import { useEffect, useMemo } from 'react';
import { PREFILL_SOURCES } from '@/prefill/registry';
import type { PrefillContext, PrefillOption } from '@/prefill/types';
import type { FieldDef } from '@/domain/types';

interface PrefillPickerModalProps {
  field: FieldDef;
  ctx: PrefillContext;
  onSelect: (option: PrefillOption) => void;
  onClose: () => void;
}

export function PrefillPickerModal({
  field,
  ctx,
  onSelect,
  onClose,
}: PrefillPickerModalProps) {
  // Compute groups once per (selectedNodeId, sources). Each source decides
  // what to surface; this component never branches on source type.
  const sections = useMemo(
    () =>
      PREFILL_SOURCES.map((source) => ({
        source,
        groups: source.getGroups(ctx),
      })),
    [ctx],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pick prefill source"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <h2 className="text-base font-semibold text-slate-900">
            Prefill <span className="text-slate-500">{field.label}</span> from…
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close prefill picker"
            className="rounded-full border border-slate-300 px-2 py-0.5 text-sm text-slate-600 hover:bg-slate-100"
          >
            ×
          </button>
        </header>

        <div className="max-h-[60vh] overflow-auto">
          {sections.every((s) => s.groups.length === 0) ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500">
              No prefill values available for this field.
            </p>
          ) : (
            sections.map(({ source, groups }) =>
              groups.length === 0 ? null : (
                <section key={source.id} className="border-b border-slate-100 last:border-b-0">
                  <h3 className="bg-slate-50 px-5 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {source.label}
                  </h3>
                  <div className="px-5 py-2">
                    {groups.map((group) => (
                      <div key={group.id} className="py-2">
                        <div className="text-xs font-medium text-slate-500">{group.label}</div>
                        <ul className="mt-1 divide-y divide-slate-100 rounded-md border border-slate-200">
                          {group.options.map((option) => (
                            <li key={option.id}>
                              <button
                                type="button"
                                onClick={() => onSelect(option)}
                                className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-slate-50"
                                data-testid={`prefill-option-${option.id}`}
                              >
                                <span className="text-slate-900">{option.label}</span>
                                {option.preview ? (
                                  <span className="text-xs text-slate-400">{option.preview}</span>
                                ) : null}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </section>
              ),
            )
          )}
        </div>
      </div>
    </div>
  );
}
