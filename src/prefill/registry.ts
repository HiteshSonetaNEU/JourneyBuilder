import { directDependenciesSource } from './sources/directDependencies';
import { transitiveDependenciesSource } from './sources/transitiveDependencies';
import { globalPropertiesSource } from './sources/globalProperties';
import type { PrefillSource } from './types';

/**
 * Single point of registration for prefill data sources.
 *
 * To add a new source:
 *   1. Implement `PrefillSource` (see `src/prefill/types.ts`) in a new file under
 *      `src/prefill/sources/`.
 *   2. Import and append it to this array.
 *
 * Display order in the picker matches the order here.
 */
export const PREFILL_SOURCES: readonly PrefillSource[] = [
  directDependenciesSource,
  transitiveDependenciesSource,
  globalPropertiesSource,
];

export function findSource(sourceId: string): PrefillSource | undefined {
  return PREFILL_SOURCES.find((s) => s.id === sourceId);
}
