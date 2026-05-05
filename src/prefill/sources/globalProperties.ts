import type { MappingRef } from '@/domain/types';
import type { PrefillSource } from '../types';

/**
 * Stand-in for the "Action Properties" / "Client Organization Properties"
 * the prompt mentions but says to ignore. Keep it static so adding a new
 * key here is a one-liner — it's purely illustrative.
 */
const GLOBAL_GROUPS: Array<{
  id: string;
  label: string;
  values: Array<{ key: string; label: string; preview?: string }>;
}> = [
  {
    id: 'action-properties',
    label: 'Action properties',
    values: [
      { key: 'action.id', label: 'Action ID', preview: 'string' },
      { key: 'action.name', label: 'Action name', preview: 'string' },
      { key: 'action.created_at', label: 'Created at', preview: 'datetime' },
    ],
  },
  {
    id: 'client-organization-properties',
    label: 'Client organization properties',
    values: [
      { key: 'organization.id', label: 'Organization ID', preview: 'string' },
      { key: 'organization.name', label: 'Organization name', preview: 'string' },
      { key: 'organization.tier', label: 'Tier', preview: 'enum' },
    ],
  },
];

export interface GlobalPropertyPayload {
  groupId: string;
  key: string;
}

function isGlobalPropertyPayload(p: unknown): p is GlobalPropertyPayload {
  return (
    typeof p === 'object' &&
    p !== null &&
    typeof (p as GlobalPropertyPayload).groupId === 'string' &&
    typeof (p as GlobalPropertyPayload).key === 'string'
  );
}

export const globalPropertiesSource: PrefillSource = {
  id: 'global-properties',
  label: 'Global properties',

  getGroups: () =>
    GLOBAL_GROUPS.map((group) => ({
      id: `global-properties:${group.id}`,
      label: group.label,
      options: group.values.map((v) => ({
        id: `${group.id}:${v.key}`,
        label: v.label,
        preview: v.preview,
        ref: {
          sourceId: 'global-properties',
          payload: { groupId: group.id, key: v.key } satisfies GlobalPropertyPayload,
        } satisfies MappingRef,
      })),
    })),

  formatLabel(ref) {
    if (!isGlobalPropertyPayload(ref.payload)) return '(invalid mapping)';
    const payload = ref.payload;
    const group = GLOBAL_GROUPS.find((g) => g.id === payload.groupId);
    const value = group?.values.find((v) => v.key === payload.key);
    const groupLabel = group?.label ?? payload.groupId;
    const valueLabel = value?.label ?? payload.key;
    return `${groupLabel}.${valueLabel}`;
  },
};
