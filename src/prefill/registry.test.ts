import { describe, expect, it } from 'vitest';
import { buildGraphIndex } from '@/domain/graph';
import { makeDiamondFixture } from '../../test/fixtures/graphFactory';
import { resolveMappingLabel } from './format';
import { PREFILL_SOURCES, findSource } from './registry';

describe('prefill registry', () => {
  it('every registered source has a unique id', () => {
    const ids = PREFILL_SOURCES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('findSource returns the matching source', () => {
    expect(findSource('direct-dependencies')?.id).toBe('direct-dependencies');
    expect(findSource('does-not-exist')).toBeUndefined();
  });
});

describe('resolveMappingLabel', () => {
  const { graph } = makeDiamondFixture();
  const ctx = { graph: buildGraphIndex(graph), selectedNodeId: 'node-d' };

  it('delegates to the source that produced the ref (direct dep)', () => {
    expect(
      resolveMappingLabel(
        { sourceId: 'direct-dependencies', payload: { nodeId: 'node-b', fieldKey: 'subject' } },
        ctx,
      ),
    ).toBe('Form B.Subject');
  });

  it('delegates to the source that produced the ref (transitive dep)', () => {
    expect(
      resolveMappingLabel(
        { sourceId: 'transitive-dependencies', payload: { nodeId: 'node-a', fieldKey: 'email' } },
        ctx,
      ),
    ).toBe('Form A.Email');
  });

  it('delegates to the source that produced the ref (global)', () => {
    expect(
      resolveMappingLabel(
        {
          sourceId: 'global-properties',
          payload: { groupId: 'action-properties', key: 'action.id' },
        },
        ctx,
      ),
    ).toBe('Action properties.Action ID');
  });

  it('returns a graceful fallback for unknown source ids', () => {
    expect(resolveMappingLabel({ sourceId: 'nope', payload: {} }, ctx)).toBe('(unknown source)');
  });
});
