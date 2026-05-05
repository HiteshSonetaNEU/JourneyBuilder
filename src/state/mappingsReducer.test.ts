import { describe, expect, it } from 'vitest';
import { initialMappingsState, mappingsReducer } from './mappingsReducer';
import type { MappingRef } from '@/domain/types';

const ref = (sourceId: string, payload: unknown): MappingRef => ({ sourceId, payload });

describe('mappingsReducer', () => {
  it('SET_MAPPING adds a mapping for a field', () => {
    const next = mappingsReducer(initialMappingsState, {
      type: 'SET_MAPPING',
      nodeId: 'n1',
      fieldKey: 'email',
      ref: ref('direct', { nodeId: 'n0', fieldKey: 'email' }),
    });
    expect(next.n1.email.sourceId).toBe('direct');
  });

  it('SET_MAPPING overwrites an existing mapping for the same field', () => {
    let s = mappingsReducer(initialMappingsState, {
      type: 'SET_MAPPING',
      nodeId: 'n1',
      fieldKey: 'email',
      ref: ref('direct', { v: 1 }),
    });
    s = mappingsReducer(s, {
      type: 'SET_MAPPING',
      nodeId: 'n1',
      fieldKey: 'email',
      ref: ref('global', { v: 2 }),
    });
    expect(s.n1.email).toEqual({ sourceId: 'global', payload: { v: 2 } });
  });

  it('SET_MAPPING preserves other nodes and other fields', () => {
    let s = mappingsReducer(initialMappingsState, {
      type: 'SET_MAPPING',
      nodeId: 'n1',
      fieldKey: 'email',
      ref: ref('direct', {}),
    });
    s = mappingsReducer(s, {
      type: 'SET_MAPPING',
      nodeId: 'n1',
      fieldKey: 'name',
      ref: ref('direct', {}),
    });
    s = mappingsReducer(s, {
      type: 'SET_MAPPING',
      nodeId: 'n2',
      fieldKey: 'email',
      ref: ref('direct', {}),
    });
    expect(Object.keys(s.n1)).toEqual(expect.arrayContaining(['email', 'name']));
    expect(s.n2.email).toBeDefined();
  });

  it('CLEAR_MAPPING removes a single field, keeping siblings', () => {
    let s = mappingsReducer(initialMappingsState, {
      type: 'SET_MAPPING',
      nodeId: 'n1',
      fieldKey: 'email',
      ref: ref('direct', {}),
    });
    s = mappingsReducer(s, {
      type: 'SET_MAPPING',
      nodeId: 'n1',
      fieldKey: 'name',
      ref: ref('direct', {}),
    });
    s = mappingsReducer(s, { type: 'CLEAR_MAPPING', nodeId: 'n1', fieldKey: 'email' });
    expect(s.n1.email).toBeUndefined();
    expect(s.n1.name).toBeDefined();
  });

  it('CLEAR_MAPPING removes the node entry when its last field is cleared', () => {
    let s = mappingsReducer(initialMappingsState, {
      type: 'SET_MAPPING',
      nodeId: 'n1',
      fieldKey: 'email',
      ref: ref('direct', {}),
    });
    s = mappingsReducer(s, { type: 'CLEAR_MAPPING', nodeId: 'n1', fieldKey: 'email' });
    expect(s.n1).toBeUndefined();
  });

  it('CLEAR_MAPPING is a no-op when nothing is set', () => {
    const s = mappingsReducer(initialMappingsState, {
      type: 'CLEAR_MAPPING',
      nodeId: 'n1',
      fieldKey: 'email',
    });
    expect(s).toBe(initialMappingsState);
  });

  it('RESET returns the initial state', () => {
    let s = mappingsReducer(initialMappingsState, {
      type: 'SET_MAPPING',
      nodeId: 'n1',
      fieldKey: 'email',
      ref: ref('direct', {}),
    });
    s = mappingsReducer(s, { type: 'RESET' });
    expect(s).toEqual(initialMappingsState);
  });
});
