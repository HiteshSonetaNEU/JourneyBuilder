import type { ApiActionBlueprintGraph, ApiForm, ApiNode } from '@/api/types';
import type { FieldDef, GraphIndex } from './types';

export function buildGraphIndex(graph: ApiActionBlueprintGraph): GraphIndex {
  const nodesById = new Map<string, ApiNode>();
  const formsById = new Map<string, ApiForm>();
  const parents = new Map<string, Set<string>>();
  const children = new Map<string, Set<string>>();

  for (const node of graph.nodes) {
    nodesById.set(node.id, node);
    parents.set(node.id, new Set(node.data.prerequisites ?? []));
    if (!children.has(node.id)) children.set(node.id, new Set());
  }

  for (const node of graph.nodes) {
    for (const parentId of node.data.prerequisites ?? []) {
      let bucket = children.get(parentId);
      if (!bucket) {
        bucket = new Set();
        children.set(parentId, bucket);
      }
      bucket.add(node.id);
    }
  }

  for (const form of graph.forms) {
    formsById.set(form.id, form);
  }

  return {
    nodesById,
    formsById,
    parents: parents as Map<string, ReadonlySet<string>>,
    children: children as Map<string, ReadonlySet<string>>,
  };
}

export function getParents(index: GraphIndex, nodeId: string): ReadonlySet<string> {
  return index.parents.get(nodeId) ?? new Set();
}

/**
 * All upstream ancestors EXCLUDING direct parents — i.e. the "transitive
 * dependencies" the prompt distinguishes from "direct dependencies".
 */
export function getTransitiveAncestors(index: GraphIndex, nodeId: string): ReadonlySet<string> {
  const direct = getParents(index, nodeId);
  const seen = new Set<string>();
  const queue: string[] = [...direct];

  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const grand of getParents(index, current)) {
      if (!seen.has(grand) && !direct.has(grand) && grand !== nodeId) {
        seen.add(grand);
        queue.push(grand);
      }
    }
  }

  return seen;
}

export function getFormForNode(index: GraphIndex, nodeId: string): ApiForm | undefined {
  const node = index.nodesById.get(nodeId);
  if (!node) return undefined;
  return index.formsById.get(node.data.component_id);
}

export function getFieldsForForm(form: ApiForm): FieldDef[] {
  const props = form.field_schema?.properties ?? {};
  return Object.entries(props).map(([key, prop]) => ({
    key,
    label: typeof prop.title === 'string' && prop.title.length > 0 ? prop.title : key,
    type: prop.type,
    avantosType: prop.avantos_type,
  }));
}
