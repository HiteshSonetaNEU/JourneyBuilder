import { getTransitiveAncestors } from '@/domain/graph';
import { createFormFieldSource } from './formField';

export const transitiveDependenciesSource = createFormFieldSource({
  id: 'transitive-dependencies',
  label: 'Transitive dependencies',
  selectNodeIds: (ctx) => getTransitiveAncestors(ctx.graph, ctx.selectedNodeId),
});
