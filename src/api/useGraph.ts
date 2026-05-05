import { useEffect, useState } from 'react';
import { fetchActionBlueprintGraph, type FetchGraphOptions } from './client';
import type { ApiActionBlueprintGraph } from './types';

interface State {
  status: 'loading' | 'success' | 'error';
  data: ApiActionBlueprintGraph | null;
  error: string | null;
}

export function useGraph(opts: FetchGraphOptions): State {
  const [state, setState] = useState<State>({ status: 'loading', data: null, error: null });

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading', data: null, error: null });

    fetchActionBlueprintGraph(opts)
      .then((data) => {
        if (cancelled) return;
        setState({ status: 'success', data, error: null });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setState({
          status: 'error',
          data: null,
          error: err instanceof Error ? err.message : String(err),
        });
      });

    return () => {
      cancelled = true;
    };
    // We depend on the primitive fields, not the object identity of `opts`,
    // so callers don't have to memoise the whole object.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.baseUrl, opts.tenantId, opts.blueprintId, opts.fetchFn]);

  return state;
}
