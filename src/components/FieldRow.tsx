import { useMappings } from '@/state/MappingsContext';
import { resolveMappingLabel } from '@/prefill/format';
import type { FieldDef } from '@/domain/types';
import type { PrefillContext } from '@/prefill/types';

interface FieldRowProps {
  nodeId: string;
  field: FieldDef;
  ctx: PrefillContext;
  onPick: (field: FieldDef) => void;
}

export function FieldRow({ nodeId, field, ctx, onPick }: FieldRowProps) {
  const { getMapping, clearMapping } = useMappings();
  const ref = getMapping(nodeId, field.key);
  const isSet = !!ref;

  return (
    <div
      className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white px-4 py-3"
      data-testid={`field-row-${field.key}`}
    >
      <div className="min-w-0">
        <div className="font-medium text-slate-900">{field.label}</div>
        <div className="text-xs text-slate-500">
          {field.avantosType ?? field.type}
        </div>
      </div>

      {isSet ? (
        <div className="flex items-center gap-2">
          <span
            className="rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-800"
            data-testid={`field-mapping-${field.key}`}
          >
            {resolveMappingLabel(ref, ctx)}
          </span>
          <button
            type="button"
            aria-label={`Clear prefill for ${field.label}`}
            onClick={() => clearMapping(nodeId, field.key)}
            className="rounded-full border border-slate-300 px-2 py-0.5 text-sm text-slate-600 hover:bg-slate-100"
          >
            ×
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onPick(field)}
          className="rounded-md border border-dashed border-slate-300 px-3 py-1 text-sm text-slate-500 hover:border-slate-400 hover:text-slate-700"
        >
          no prefill
        </button>
      )}
    </div>
  );
}
