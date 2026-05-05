import type { ApiActionBlueprintGraph } from './types';

export interface FetchGraphOptions {
  baseUrl: string;
  tenantId: string;
  blueprintId: string;
  fetchFn?: typeof fetch;
}

export async function fetchActionBlueprintGraph(
  opts: FetchGraphOptions,
): Promise<ApiActionBlueprintGraph> {
  const { baseUrl, tenantId, blueprintId, fetchFn = fetch } = opts;
  const url = `${baseUrl.replace(/\/$/, '')}/api/v1/${encodeURIComponent(
    tenantId,
  )}/actions/blueprints/${encodeURIComponent(blueprintId)}/graph`;

  const response = await fetchFn(url, {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch action blueprint graph: ${response.status} ${response.statusText}`);
  }

  return (await response.json()) as ApiActionBlueprintGraph;
}
