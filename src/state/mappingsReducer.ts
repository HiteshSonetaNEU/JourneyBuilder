import type { MappingRef, MappingsState } from '@/domain/types';

export type MappingsAction =
  | { type: 'SET_MAPPING'; nodeId: string; fieldKey: string; ref: MappingRef }
  | { type: 'CLEAR_MAPPING'; nodeId: string; fieldKey: string }
  | { type: 'RESET' };

export const initialMappingsState: MappingsState = {};

export function mappingsReducer(state: MappingsState, action: MappingsAction): MappingsState {
  switch (action.type) {
    case 'SET_MAPPING': {
      const nodeMappings = { ...(state[action.nodeId] ?? {}) };
      nodeMappings[action.fieldKey] = action.ref;
      return { ...state, [action.nodeId]: nodeMappings };
    }
    case 'CLEAR_MAPPING': {
      const existing = state[action.nodeId];
      if (!existing || !(action.fieldKey in existing)) return state;
      const { [action.fieldKey]: _removed, ...rest } = existing;
      void _removed;
      if (Object.keys(rest).length === 0) {
        const { [action.nodeId]: _node, ...withoutNode } = state;
        void _node;
        return withoutNode;
      }
      return { ...state, [action.nodeId]: rest };
    }
    case 'RESET':
      return initialMappingsState;
    default:
      return state;
  }
}
