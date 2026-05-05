export interface ApiPosition {
  x: number;
  y: number;
}

export interface ApiNodeData {
  id: string;
  component_key: string;
  component_type: string;
  component_id: string;
  name: string;
  prerequisites: string[];
  permitted_roles: string[];
  input_mapping: Record<string, unknown>;
  sla_duration: { number: number; unit: string };
  approval_required: boolean;
  approval_roles: string[];
}

export interface ApiNode {
  id: string;
  type: string;
  position: ApiPosition;
  data: ApiNodeData;
}

export interface ApiEdge {
  source: string;
  target: string;
}

export interface ApiFieldSchemaProperty {
  avantos_type?: string;
  title?: string;
  type: string;
  format?: string;
  enum?: unknown[];
  items?: unknown;
  [key: string]: unknown;
}

export interface ApiFieldSchema {
  type: 'object';
  properties: Record<string, ApiFieldSchemaProperty>;
  required?: string[];
}

export interface ApiForm {
  id: string;
  name: string;
  description?: string;
  is_reusable?: boolean;
  field_schema: ApiFieldSchema;
  ui_schema?: unknown;
  dynamic_field_config?: unknown;
}

export interface ApiActionBlueprintGraph {
  $schema?: string;
  id: string;
  tenant_id: string;
  name: string;
  description?: string;
  category?: string;
  nodes: ApiNode[];
  edges: ApiEdge[];
  forms: ApiForm[];
  branches?: unknown[];
  triggers?: unknown[];
}
