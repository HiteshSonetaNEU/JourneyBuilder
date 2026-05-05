import type { ApiActionBlueprintGraph, ApiForm, ApiNode } from '@/api/types';

export function makeNode(
  id: string,
  prerequisites: string[],
  componentId: string,
  name = id,
): ApiNode {
  return {
    id,
    type: 'form',
    position: { x: 0, y: 0 },
    data: {
      id: `bp_c_${id}`,
      component_key: id,
      component_type: 'form',
      component_id: componentId,
      name,
      prerequisites,
      permitted_roles: [],
      input_mapping: {},
      sla_duration: { number: 0, unit: 'minutes' },
      approval_required: false,
      approval_roles: [],
    },
  };
}

export function makeForm(
  id: string,
  fields: Record<string, { type: string; title?: string; avantos_type?: string }>,
  name = id,
): ApiForm {
  return {
    id,
    name,
    field_schema: { type: 'object', properties: fields },
  };
}

export function makeGraph(nodes: ApiNode[], forms: ApiForm[]): ApiActionBlueprintGraph {
  return {
    id: 'bp_test',
    tenant_id: 't1',
    name: 'test blueprint',
    nodes,
    edges: nodes.flatMap((n) =>
      n.data.prerequisites.map((source) => ({ source, target: n.id })),
    ),
    forms,
  };
}

/**
 * Diamond fixture used across prefill tests:
 *
 *   A (form_a: email, name)
 *   |
 *   B (form_b: subject)
 *   |
 *   C (form_c: body) -- uses form_b too via reuse below
 *   |
 *   D (form_d: notes)        --- selected node in tests
 *   ^   ^
 *   B   C   (D depends on both)
 *
 * Direct deps of D: B, C.
 * Transitive deps of D: A.
 *
 * Bonus: B and a sibling node E both reference form_b — proving traversal
 * is by node id, not form id.
 */
export function makeDiamondFixture() {
  const formA = makeForm(
    'f_a',
    {
      email: { type: 'string', title: 'Email', avantos_type: 'email' },
      name: { type: 'string', title: 'Name' },
    },
    'Form A',
  );
  const formB = makeForm(
    'f_b',
    { subject: { type: 'string', title: 'Subject' } },
    'Form B',
  );
  const formC = makeForm('f_c', { body: { type: 'string', title: 'Body' } }, 'Form C');
  const formD = makeForm('f_d', { notes: { type: 'string', title: 'Notes' } }, 'Form D');

  const a = makeNode('node-a', [], 'f_a', 'Form A');
  const b = makeNode('node-b', ['node-a'], 'f_b', 'Form B');
  const c = makeNode('node-c', ['node-a'], 'f_c', 'Form C');
  const d = makeNode('node-d', ['node-b', 'node-c'], 'f_d', 'Form D');
  const eShareB = makeNode('node-e', [], 'f_b', 'Form E (also Form B)');

  return {
    graph: makeGraph([a, b, c, d, eShareB], [formA, formB, formC, formD]),
    nodes: { a, b, c, d, eShareB },
    forms: { formA, formB, formC, formD },
  };
}
