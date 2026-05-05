import { createContext, useCallback, useContext, useMemo, useReducer } from 'react';
import type { ReactNode } from 'react';
import type { MappingRef, MappingsState } from '@/domain/types';
import {
  initialMappingsState,
  mappingsReducer,
  type MappingsAction,
} from './mappingsReducer';

interface MappingsContextValue {
  state: MappingsState;
  setMapping: (nodeId: string, fieldKey: string, ref: MappingRef) => void;
  clearMapping: (nodeId: string, fieldKey: string) => void;
  reset: () => void;
  getMapping: (nodeId: string, fieldKey: string) => MappingRef | undefined;
}

const MappingsContext = createContext<MappingsContextValue | null>(null);

export interface MappingsProviderProps {
  children: ReactNode;
  initialState?: MappingsState;
}

export function MappingsProvider({ children, initialState }: MappingsProviderProps) {
  const [state, dispatch] = useReducer(
    mappingsReducer,
    initialState ?? initialMappingsState,
  );

  const setMapping = useCallback(
    (nodeId: string, fieldKey: string, ref: MappingRef) =>
      dispatch({ type: 'SET_MAPPING', nodeId, fieldKey, ref } satisfies MappingsAction),
    [],
  );

  const clearMapping = useCallback(
    (nodeId: string, fieldKey: string) =>
      dispatch({ type: 'CLEAR_MAPPING', nodeId, fieldKey } satisfies MappingsAction),
    [],
  );

  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  const getMapping = useCallback(
    (nodeId: string, fieldKey: string) => state[nodeId]?.[fieldKey],
    [state],
  );

  const value = useMemo<MappingsContextValue>(
    () => ({ state, setMapping, clearMapping, reset, getMapping }),
    [state, setMapping, clearMapping, reset, getMapping],
  );

  return <MappingsContext.Provider value={value}>{children}</MappingsContext.Provider>;
}

// Co-locating the hook with the provider is intentional — the rule below
// warns about Fast Refresh boundaries, but the trade-off (one extra file)
// isn't worth it for this small surface.
// eslint-disable-next-line react-refresh/only-export-components
export function useMappings(): MappingsContextValue {
  const ctx = useContext(MappingsContext);
  if (!ctx) {
    throw new Error('useMappings must be used inside <MappingsProvider>');
  }
  return ctx;
}
