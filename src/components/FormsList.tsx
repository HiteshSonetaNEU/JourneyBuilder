import type { ApiNode } from '@/api/types';

interface FormsListProps {
  nodes: readonly ApiNode[];
  selectedNodeId: string | null;
  onSelect: (nodeId: string) => void;
}

export function FormsList({ nodes, selectedNodeId, onSelect }: FormsListProps) {
  if (nodes.length === 0) {
    return <p className="px-4 py-6 text-sm text-slate-500">No forms in this blueprint.</p>;
  }

  const nameById = new Map(nodes.map((n) => [n.id, n.data.name]));

  return (
    <ul className="divide-y divide-slate-200">
      {nodes.map((node) => {
        const isSelected = node.id === selectedNodeId;
        const parentNames = node.data.prerequisites
          .map((id) => nameById.get(id) ?? id)
          .join(', ');
        return (
          <li key={node.id}>
            <button
              type="button"
              onClick={() => onSelect(node.id)}
              aria-current={isSelected ? 'true' : undefined}
              className={[
                'block w-full px-4 py-3 text-left text-sm transition-colors',
                isSelected ? 'bg-slate-900 text-white' : 'hover:bg-slate-100 text-slate-900',
              ].join(' ')}
            >
              <div className="font-medium">{node.data.name}</div>
              <div
                className={
                  isSelected ? 'text-xs text-slate-300' : 'text-xs text-slate-500'
                }
              >
                {parentNames === '' ? 'no upstream forms' : `depends on ${parentNames}`}
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
