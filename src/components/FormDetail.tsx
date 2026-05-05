import { useState } from 'react';
import { getFieldsForForm, getFormForNode } from '@/domain/graph';
import type { FieldDef, GraphIndex } from '@/domain/types';
import { useMappings } from '@/state/MappingsContext';
import { FieldRow } from './FieldRow';
import { PrefillPickerModal } from './PrefillPickerModal';

interface FormDetailProps {
  graph: GraphIndex;
  selectedNodeId: string;
}

export function FormDetail({ graph, selectedNodeId }: FormDetailProps) {
  const { setMapping } = useMappings();
  const [picking, setPicking] = useState<FieldDef | null>(null);

  const node = graph.nodesById.get(selectedNodeId);
  const form = node ? getFormForNode(graph, node.id) : undefined;
  const fields = form ? getFieldsForForm(form) : [];
  const ctx = { graph, selectedNodeId };

  if (!node) {
    return (
      <p className="px-6 py-8 text-sm text-slate-500">Select a form on the left.</p>
    );
  }

  if (!form) {
    return (
      <p className="px-6 py-8 text-sm text-slate-500">
        No form is associated with {node.data.name}.
      </p>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <header className="border-b border-slate-200 px-6 py-4">
        <h1 className="text-lg font-semibold text-slate-900">{node.data.name}</h1>
        <p className="text-xs text-slate-500">
          {fields.length} field{fields.length === 1 ? '' : 's'} · prefill mapping
        </p>
      </header>

      <div className="flex-1 space-y-2 overflow-auto px-6 py-4">
        {fields.map((field) => (
          <FieldRow
            key={field.key}
            nodeId={node.id}
            field={field}
            ctx={ctx}
            onPick={setPicking}
          />
        ))}
        {fields.length === 0 ? (
          <p className="text-sm text-slate-500">This form has no fields.</p>
        ) : null}
      </div>

      {picking ? (
        <PrefillPickerModal
          field={picking}
          ctx={ctx}
          onSelect={(option) => {
            setMapping(node.id, picking.key, option.ref);
            setPicking(null);
          }}
          onClose={() => setPicking(null)}
        />
      ) : null}
    </div>
  );
}
