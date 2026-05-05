import type { ApiNode } from '@/api/types';
import { getFieldsForForm, getFormForNode } from '@/domain/graph';
import type { GraphIndex, MappingRef } from '@/domain/types';
import type { PrefillContext, PrefillGroup, PrefillSource } from '../types';

export interface FormFieldPayload {
  nodeId: string;
  fieldKey: string;
}

function isFormFieldPayload(p: unknown): p is FormFieldPayload {
  return (
    typeof p === 'object' &&
    p !== null &&
    typeof (p as FormFieldPayload).nodeId === 'string' &&
    typeof (p as FormFieldPayload).fieldKey === 'string'
  );
}

function buildGroupForNode(graph: GraphIndex, sourceId: string, node: ApiNode): PrefillGroup | null {
  const form = getFormForNode(graph, node.id);
  if (!form) return null;
  const fields = getFieldsForForm(form);
  if (fields.length === 0) return null;

  return {
    id: `${sourceId}:${node.id}`,
    label: node.data.name,
    options: fields.map((f) => ({
      id: `${node.id}:${f.key}`,
      label: f.label,
      preview: f.avantosType ?? f.type,
      ref: {
        sourceId,
        payload: { nodeId: node.id, fieldKey: f.key } satisfies FormFieldPayload,
      } satisfies MappingRef,
    })),
  };
}

/**
 * Internal factory shared by the direct- and transitive-dependency sources.
 * Both expose the same `MappingRef.payload` shape (a node id + field key)
 * but pull from different slices of the graph.
 */
export function createFormFieldSource(args: {
  id: string;
  label: string;
  selectNodeIds: (ctx: PrefillContext) => Iterable<string>;
}): PrefillSource {
  const { id, label, selectNodeIds } = args;
  return {
    id,
    label,

    getGroups(ctx) {
      const groups: PrefillGroup[] = [];
      for (const nodeId of selectNodeIds(ctx)) {
        const node = ctx.graph.nodesById.get(nodeId);
        if (!node) continue;
        const group = buildGroupForNode(ctx.graph, id, node);
        if (group) groups.push(group);
      }
      return groups.sort((a, b) => a.label.localeCompare(b.label));
    },

    formatLabel(ref, ctx) {
      if (!isFormFieldPayload(ref.payload)) return '(invalid mapping)';
      const node = ctx.graph.nodesById.get(ref.payload.nodeId);
      const form = node ? getFormForNode(ctx.graph, node.id) : undefined;
      const field = form?.field_schema.properties[ref.payload.fieldKey];
      const fieldLabel =
        (typeof field?.title === 'string' && field.title) || ref.payload.fieldKey;
      const nodeLabel = node?.data.name ?? ref.payload.nodeId;
      return `${nodeLabel}.${fieldLabel}`;
    },
  };
}
