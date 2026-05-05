import { describe, expect, it } from 'vitest';
import { buildGraphIndex } from '@/domain/graph';
import { makeDiamondFixture } from '../../../test/fixtures/graphFactory';
import { globalPropertiesSource } from './globalProperties';

describe('globalPropertiesSource', () => {
  const { graph } = makeDiamondFixture();
  const index = buildGraphIndex(graph);
  const ctx = { graph: index, selectedNodeId: 'node-d' };

  it('exposes Action and Client Organization groups', () => {
    const groups = globalPropertiesSource.getGroups(ctx);
    const labels = groups.map((g) => g.label);
    expect(labels).toEqual(['Action properties', 'Client organization properties']);
  });

  it('options carry the source id and a structured payload', () => {
    const groups = globalPropertiesSource.getGroups(ctx);
    const firstOption = groups[0].options[0];
    expect(firstOption.ref.sourceId).toBe('global-properties');
    expect(firstOption.ref.payload).toMatchObject({ groupId: 'action-properties' });
  });

  it('formatLabel renders "Group.Value"', () => {
    const label = globalPropertiesSource.formatLabel(
      { sourceId: 'global-properties', payload: { groupId: 'action-properties', key: 'action.id' } },
      ctx,
    );
    expect(label).toBe('Action properties.Action ID');
  });
});
