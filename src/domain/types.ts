import type { ApiForm, ApiNode } from '@/api/types';

export interface FieldDef {
  key: string;
  label: string;
  type: string;
  avantosType?: string;
}

export interface MappingRef {
  sourceId: string;
  payload: unknown;
}

export type MappingsState = Record<string, Record<string, MappingRef>>;

export interface GraphIndex {
  nodesById: Map<string, ApiNode>;
  formsById: Map<string, ApiForm>;
  parents: Map<string, ReadonlySet<string>>;
  children: Map<string, ReadonlySet<string>>;
}
