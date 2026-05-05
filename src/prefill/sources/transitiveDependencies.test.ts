import { describe, expect, it } from 'vitest';
import { buildGraphIndex } from '@/domain/graph';
import { makeDiamondFixture } from '../../../test/fixtures/graphFactory';
import { transitiveDependenciesSource } from './transitiveDependencies';

describe('transitiveDependenciesSource', () => {
  const { graph } = makeDiamondFixture();
  const index = buildGraphIndex(graph);

  it('returns ancestors that are NOT direct parents (Form A only for D)', () => {
    const groups = transitiveDependenciesSource.getGroups({
      graph: index,
      selectedNodeId: 'node-d',
    });

    expect(groups.map((g) => g.label)).toEqual(['Form A']);
    const formA = groups[0];
    expect(formA.options.map((o) => o.label).sort()).toEqual(['Email', 'Name']);
  });

  it('returns no groups when there are no transitive ancestors', () => {
    const groups = transitiveDependenciesSource.getGroups({
      graph: index,
      selectedNodeId: 'node-b', // direct parent is A; no further ancestors.
    });
    expect(groups).toEqual([]);
  });

  it('formatLabel resolves node and field names correctly', () => {
    const label = transitiveDependenciesSource.formatLabel(
      {
        sourceId: 'transitive-dependencies',
        payload: { nodeId: 'node-a', fieldKey: 'email' },
      },
      { graph: index, selectedNodeId: 'node-d' },
    );
    expect(label).toBe('Form A.Email');
  });
});
