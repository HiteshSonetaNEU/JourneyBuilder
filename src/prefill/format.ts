import type { MappingRef } from '@/domain/types';
import { findSource } from './registry';
import type { PrefillContext } from './types';

/**
 * Render a chosen MappingRef as a label by delegating to the source that
 * produced it. Keeps consumers (FieldRow, etc.) free of any per-source
 * branching.
 */
export function resolveMappingLabel(ref: MappingRef, ctx: PrefillContext): string {
  const source = findSource(ref.sourceId);
  if (!source) return '(unknown source)';
  return source.formatLabel(ref, ctx);
}
