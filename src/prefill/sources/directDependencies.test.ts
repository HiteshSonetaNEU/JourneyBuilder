import { describe, expect, it } from 'vitest';
import { buildGraphIndex } from '@/domain/graph';
import { makeDiamondFixture } from '../../../test/fixtures/graphFactory';
import { directDependenciesSource } from './directDependencies';
import type { FormFieldPayload } from './formField';

describe('directDependenciesSource', () => {
  const { graph } = makeDiamondFixture();
  const index = buildGraphIndex(graph);

  it('returns one group per direct parent and lists their form fields', () => {
    const groups = directDependenciesSource.getGroups({
      graph: index,
      selectedNodeId: 'node-d',
    });

    const labels = groups.map((g) => g.label).sort();
    expect(labels).toEqual(['Form B', 'Form C']);

    const formB = groups.find((g) => g.label === 'Form B')!;
    expect(formB.options.map((o) => o.label)).toEqual(['Subject']);
    expect(formB.options[0].ref).toEqual({
      sourceId: 'direct-dependencies',
      payload: { nodeId: 'node-b', fieldKey: 'subject' } satisfies FormFieldPayload,
    });
  });

  it('returns no groups when the selected node has no parents', () => {
    const groups = directDependenciesSource.getGroups({
      graph: index,
      selectedNodeId: 'node-a',
    });
    expect(groups).toEqual([]);
  });

  it('formatLabel renders "Node.Field"', () => {
    const label = directDependenciesSource.formatLabel(
      {
        sourceId: 'direct-dependencies',
        payload: { nodeId: 'node-b', fieldKey: 'subject' },
      },
      { graph: index, selectedNodeId: 'node-d' },
    );
    expect(label).toBe('Form B.Subject');
  });
});
