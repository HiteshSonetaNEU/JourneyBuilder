import { getParents } from '@/domain/graph';
import { createFormFieldSource } from './formField';

export const directDependenciesSource = createFormFieldSource({
  id: 'direct-dependencies',
  label: 'Direct dependencies',
  selectNodeIds: (ctx) => getParents(ctx.graph, ctx.selectedNodeId),
});
