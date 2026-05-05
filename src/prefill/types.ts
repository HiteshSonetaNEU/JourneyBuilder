import type { GraphIndex, MappingRef } from '@/domain/types';

export interface PrefillContext {
  graph: GraphIndex;
  selectedNodeId: string;
}

export interface PrefillOption {
  /** Stable id used as React key inside a group. */
  id: string;
  /** Human-readable name for the value (e.g. "email"). */
  label: string;
  /** What gets stored on the field's mapping when this option is chosen. */
  ref: MappingRef;
  /** Optional secondary text (e.g. type, sample). */
  preview?: string;
}

export interface PrefillGroup {
  /** Stable id used as React key inside the picker. */
  id: string;
  /** Header for the group (e.g. "Form A"). */
  label: string;
  options: PrefillOption[];
}

/**
 * The sole extension point for prefill data.
 *
 * To add a new data source:
 *   1. Implement this interface in a new file under `src/prefill/sources/`.
 *   2. Append it to `PREFILL_SOURCES` in `src/prefill/registry.ts`.
 *
 * Owned by each source:
 *   - the shape of `MappingRef.payload` it produces
 *   - the groups/options it contributes
 *   - how a chosen ref renders back as a label in the UI
 *
 * The picker and the field row stay generic — they never branch on `sourceId`.
 */
export interface PrefillSource {
  /** Unique among registered sources. Stored on every MappingRef this source produces. */
  readonly id: string;
  /** Section header in the picker. */
  readonly label: string;

  getGroups(ctx: PrefillContext): PrefillGroup[];

  /**
   * Render a chosen MappingRef as a short label in the field row
   * (e.g. "Form A.email" or "Org.name"). Receives only refs whose
   * `sourceId` matches this source.
   */
  formatLabel(ref: MappingRef, ctx: PrefillContext): string;
}
