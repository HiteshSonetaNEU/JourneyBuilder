import { useMemo, useState } from 'react';
import { useGraph } from '@/api/useGraph';
import { buildGraphIndex } from '@/domain/graph';
import { FormsList } from '@/components/FormsList';
import { FormDetail } from '@/components/FormDetail';
import { MappingsProvider } from '@/state/MappingsContext';

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';
const tenantId = import.meta.env.VITE_TENANT_ID ?? '123';
const blueprintId = import.meta.env.VITE_BLUEPRINT_ID ?? 'bp_456';

export function App() {
  const fetchOpts = useMemo(() => ({ baseUrl, tenantId, blueprintId }), []);
  const { status, data, error } = useGraph(fetchOpts);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const index = useMemo(() => (data ? buildGraphIndex(data) : null), [data]);

  if (status === 'loading') {
    return <p className="p-6 text-sm text-slate-500">Loading blueprint…</p>;
  }
  if (status === 'error') {
    return (
      <div className="p-6 text-sm text-red-700">
        <p>Failed to load blueprint.</p>
        <p className="mt-1 text-xs text-red-500">{error}</p>
        <p className="mt-3 text-slate-600">
          Is the mock server running on <code>{baseUrl}</code>?
        </p>
      </div>
    );
  }
  if (!data || !index) return null;

  const effectiveSelection =
    selectedNodeId && index.nodesById.has(selectedNodeId)
      ? selectedNodeId
      : data.nodes[0]?.id ?? null;

  return (
    <MappingsProvider>
      <div className="grid h-screen grid-cols-[280px_1fr]">
        <aside className="overflow-auto border-r border-slate-200 bg-white">
          <header className="border-b border-slate-200 px-4 py-3">
            <h1 className="text-sm font-semibold text-slate-900">{data.name}</h1>
            <p className="text-xs text-slate-500">{data.nodes.length} forms</p>
          </header>
          <FormsList
            nodes={data.nodes}
            selectedNodeId={effectiveSelection}
            onSelect={setSelectedNodeId}
          />
        </aside>
        <main className="overflow-hidden">
          {effectiveSelection ? (
            <FormDetail graph={index} selectedNodeId={effectiveSelection} />
          ) : (
            <p className="p-6 text-sm text-slate-500">Select a form on the left.</p>
          )}
        </main>
      </div>
    </MappingsProvider>
  );
}
