import { describe, expect, it } from 'vitest';
import type { ApiActionBlueprintGraph, ApiForm, ApiNode } from '@/api/types';
import {
  buildGraphIndex,
  getFieldsForForm,
  getFormForNode,
  getParents,
  getTransitiveAncestors,
} from './graph';

function node(id: string, prerequisites: string[], componentId = 'f_x'): ApiNode {
  return {
    id,
    type: 'form',
    position: { x: 0, y: 0 },
    data: {
      id: `bp_c_${id}`,
      component_key: id,
      component_type: 'form',
      component_id: componentId,
      name: id,
      prerequisites,
      permitted_roles: [],
      input_mapping: {},
      sla_duration: { number: 0, unit: 'minutes' },
      approval_required: false,
      approval_roles: [],
    },
  };
}

function makeForm(id: string, properties: Record<string, { type: string; title?: string; avantos_type?: string }>): ApiForm {
  return {
    id,
    name: id,
    field_schema: { type: 'object', properties },
  };
}

function graphFrom(nodes: ApiNode[], forms: ApiForm[] = []): ApiActionBlueprintGraph {
  return {
    id: 'bp_test',
    tenant_id: 't1',
    name: 'test',
    nodes,
    edges: nodes.flatMap((n) =>
      n.data.prerequisites.map((source) => ({ source, target: n.id })),
    ),
    forms,
  };
}

describe('buildGraphIndex', () => {
  it('indexes nodes, forms, parents, and children', () => {
    const idx = buildGraphIndex(
      graphFrom([node('a', []), node('b', ['a']), node('c', ['a', 'b'])]),
    );
    expect(idx.nodesById.size).toBe(3);
    expect([...getParents(idx, 'c')]).toEqual(expect.arrayContaining(['a', 'b']));
    expect([...(idx.children.get('a') ?? [])]).toEqual(expect.arrayContaining(['b', 'c']));
  });
});

describe('getTransitiveAncestors', () => {
  it('returns ancestors EXCLUDING direct parents', () => {
    // a -> b -> c. For c: direct={b}, transitive={a}.
    const idx = buildGraphIndex(graphFrom([node('a', []), node('b', ['a']), node('c', ['b'])]));
    expect([...getTransitiveAncestors(idx, 'c')]).toEqual(['a']);
  });

  it('handles a diamond — no duplicates, direct parents excluded', () => {
    //     a
    //    / \
    //   b   c
    //    \ /
    //     d
    // For d: direct={b,c}, transitive={a}.
    const idx = buildGraphIndex(
      graphFrom([node('a', []), node('b', ['a']), node('c', ['a']), node('d', ['b', 'c'])]),
    );
    expect([...getTransitiveAncestors(idx, 'd')].sort()).toEqual(['a']);
  });

  it('handles a deep chain', () => {
    // a -> b -> c -> d -> e. For e: direct={d}, transitive={a,b,c}.
    const idx = buildGraphIndex(
      graphFrom([
        node('a', []),
        node('b', ['a']),
        node('c', ['b']),
        node('d', ['c']),
        node('e', ['d']),
      ]),
    );
    expect([...getTransitiveAncestors(idx, 'e')].sort()).toEqual(['a', 'b', 'c']);
  });

  it('returns an empty set when there are no parents', () => {
    const idx = buildGraphIndex(graphFrom([node('a', [])]));
    expect([...getTransitiveAncestors(idx, 'a')]).toEqual([]);
  });

  it('does not include the node itself even via cycles in malformed input', () => {
    // Defensive: if a node erroneously lists itself as a prerequisite, it shouldn't be returned.
    const idx = buildGraphIndex(graphFrom([node('a', ['a'])]));
    expect([...getTransitiveAncestors(idx, 'a')]).toEqual([]);
  });
});

describe('getFormForNode', () => {
  it('looks up the form via component_id (multiple nodes can share a form)', () => {
    const form = makeForm('f_shared', { email: { type: 'string', title: 'Email' } });
    const idx = buildGraphIndex(
      graphFrom([node('a', [], 'f_shared'), node('b', ['a'], 'f_shared')], [form]),
    );
    expect(getFormForNode(idx, 'a')?.id).toBe('f_shared');
    expect(getFormForNode(idx, 'b')?.id).toBe('f_shared');
  });

  it('returns undefined when the node id is unknown', () => {
    const idx = buildGraphIndex(graphFrom([node('a', [])]));
    expect(getFormForNode(idx, 'missing')).toBeUndefined();
  });
});

describe('getFieldsForForm', () => {
  it('extracts fields with title labels and falls back to the property key', () => {
    const form = makeForm('f1', {
      email: { type: 'string', title: 'Email', avantos_type: 'email' },
      raw: { type: 'string' },
    });
    const fields = getFieldsForForm(form);
    expect(fields).toHaveLength(2);
    expect(fields.find((f) => f.key === 'email')).toMatchObject({ label: 'Email', avantosType: 'email' });
    expect(fields.find((f) => f.key === 'raw')).toMatchObject({ label: 'raw' });
  });
});
