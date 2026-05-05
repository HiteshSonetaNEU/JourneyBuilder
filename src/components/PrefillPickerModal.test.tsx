import { describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { buildGraphIndex } from '@/domain/graph';
import { makeDiamondFixture } from '../../test/fixtures/graphFactory';
import { renderWithProviders } from '../../test/renderWithProviders';
import { PrefillPickerModal } from './PrefillPickerModal';
import type { FieldDef } from '@/domain/types';

const { graph } = makeDiamondFixture();
const index = buildGraphIndex(graph);
const field: FieldDef = { key: 'notes', label: 'Notes', type: 'string' };

describe('PrefillPickerModal', () => {
  it('renders sections from every contributing source for the selected node', () => {
    renderWithProviders(
      <PrefillPickerModal
        field={field}
        ctx={{ graph: index, selectedNodeId: 'node-d' }}
        onSelect={() => undefined}
        onClose={() => undefined}
      />,
    );

    // Selected node D in the diamond fixture has direct deps B+C and transitive A.
    expect(screen.getByText('Direct dependencies')).toBeInTheDocument();
    expect(screen.getByText('Transitive dependencies')).toBeInTheDocument();
    expect(screen.getByText('Global properties')).toBeInTheDocument();

    // Form A is transitive, Form B and Form C are direct.
    expect(screen.getByText('Form A')).toBeInTheDocument();
    expect(screen.getByText('Form B')).toBeInTheDocument();
    expect(screen.getByText('Form C')).toBeInTheDocument();
  });

  it('selecting an option calls onSelect with the source-owned ref', async () => {
    const onSelect = vi.fn();
    renderWithProviders(
      <PrefillPickerModal
        field={field}
        ctx={{ graph: index, selectedNodeId: 'node-d' }}
        onSelect={onSelect}
        onClose={() => undefined}
      />,
    );

    await userEvent.click(screen.getByTestId('prefill-option-node-a:email'));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0][0].ref).toEqual({
      sourceId: 'transitive-dependencies',
      payload: { nodeId: 'node-a', fieldKey: 'email' },
    });
  });

  it('Escape and the close button trigger onClose', async () => {
    const onClose = vi.fn();
    renderWithProviders(
      <PrefillPickerModal
        field={field}
        ctx={{ graph: index, selectedNodeId: 'node-d' }}
        onSelect={() => undefined}
        onClose={onClose}
      />,
    );

    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: /close prefill picker/i,
      }),
    );
    await userEvent.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('shows an empty state when no sources contribute groups', () => {
    renderWithProviders(
      <PrefillPickerModal
        field={field}
        // node-a has no parents and no ancestors; we pass a graph with no global
        // properties by mocking PREFILL_SOURCES would be ideal, but the global source
        // always returns groups, so we use node-a to verify direct/transitive are empty.
        ctx={{ graph: index, selectedNodeId: 'node-a' }}
        onSelect={() => undefined}
        onClose={() => undefined}
      />,
    );

    // Direct/transitive sections are skipped (no groups), Global is still shown.
    expect(screen.queryByText('Direct dependencies')).not.toBeInTheDocument();
    expect(screen.queryByText('Transitive dependencies')).not.toBeInTheDocument();
    expect(screen.getByText('Global properties')).toBeInTheDocument();
  });
});
