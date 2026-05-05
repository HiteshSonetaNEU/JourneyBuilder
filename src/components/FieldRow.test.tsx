import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { buildGraphIndex } from '@/domain/graph';
import { makeDiamondFixture } from '../../test/fixtures/graphFactory';
import { renderWithProviders } from '../../test/renderWithProviders';
import { FieldRow } from './FieldRow';
import type { FieldDef, MappingsState } from '@/domain/types';

const { graph } = makeDiamondFixture();
const index = buildGraphIndex(graph);
const ctx = { graph: index, selectedNodeId: 'node-d' };
const field: FieldDef = { key: 'notes', label: 'Notes', type: 'string' };

describe('FieldRow', () => {
  it('renders "no prefill" when no mapping is set, and clicking opens the picker', async () => {
    const onPick = vi.fn();
    renderWithProviders(<FieldRow nodeId="node-d" field={field} ctx={ctx} onPick={onPick} />);

    const button = screen.getByRole('button', { name: /no prefill/i });
    await userEvent.click(button);

    expect(onPick).toHaveBeenCalledWith(field);
  });

  it('renders the resolved label when a mapping is set', () => {
    const initialMappings: MappingsState = {
      'node-d': {
        notes: {
          sourceId: 'direct-dependencies',
          payload: { nodeId: 'node-b', fieldKey: 'subject' },
        },
      },
    };
    renderWithProviders(
      <FieldRow nodeId="node-d" field={field} ctx={ctx} onPick={() => undefined} />,
      { initialMappings },
    );

    expect(screen.getByTestId('field-mapping-notes')).toHaveTextContent('Form B.Subject');
  });

  it('clicking the X clears the mapping', async () => {
    const initialMappings: MappingsState = {
      'node-d': {
        notes: {
          sourceId: 'direct-dependencies',
          payload: { nodeId: 'node-b', fieldKey: 'subject' },
        },
      },
    };
    renderWithProviders(
      <FieldRow nodeId="node-d" field={field} ctx={ctx} onPick={() => undefined} />,
      { initialMappings },
    );

    expect(screen.getByTestId('field-mapping-notes')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /clear prefill for notes/i }));

    expect(screen.queryByTestId('field-mapping-notes')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /no prefill/i })).toBeInTheDocument();
  });
});
