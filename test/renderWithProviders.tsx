import { render, type RenderOptions, type RenderResult } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MappingsProvider, type MappingsProviderProps } from '@/state/MappingsContext';

interface Options extends RenderOptions {
  initialMappings?: MappingsProviderProps['initialState'];
}

export function renderWithProviders(ui: ReactElement, options: Options = {}): RenderResult {
  const { initialMappings, ...rest } = options;
  return render(<MappingsProvider initialState={initialMappings}>{ui}</MappingsProvider>, rest);
}
