import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { App } from './App';
import { renderWithProviders } from '../test/renderWithProviders';
import { makeDiamondFixture } from '../test/fixtures/graphFactory';

const { graph } = makeDiamondFixture();

const server = setupServer(
  http.get('http://localhost:3000/api/v1/:tenantId/actions/blueprints/:blueprintId/graph', () =>
    HttpResponse.json(graph),
  ),
);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('App (integration)', () => {
  it('lists forms, opens a field, picks a transitive-dep value, and clears it', async () => {
    renderWithProviders(<App />);

    // 1. Wait for the fetch to resolve and the forms list to render.
    const formDButton = await screen.findByRole('button', { name: /Form D/i });
    await userEvent.click(formDButton);

    // 2. Open the picker for the "Notes" field.
    await userEvent.click(screen.getByRole('button', { name: /no prefill/i }));

    // 3. Pick a transitive-dependency value (Form A's "email").
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toBeInTheDocument();

    await userEvent.click(screen.getByTestId('prefill-option-node-a:email'));

    // 4. The mapping label is rendered via the source's formatLabel.
    await waitFor(() => {
      expect(screen.getByTestId('field-mapping-notes')).toHaveTextContent('Form A.Email');
    });

    // 5. Clear with the X button — "no prefill" returns.
    await userEvent.click(screen.getByRole('button', { name: /clear prefill for notes/i }));
    expect(screen.queryByTestId('field-mapping-notes')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /no prefill/i })).toBeInTheDocument();
  });

  it('shows an error message when the API call fails', async () => {
    server.use(
      http.get(
        'http://localhost:3000/api/v1/:tenantId/actions/blueprints/:blueprintId/graph',
        () => HttpResponse.json({ error: 'boom' }, { status: 500 }),
      ),
    );

    renderWithProviders(<App />);

    expect(await screen.findByText(/Failed to load blueprint/i)).toBeInTheDocument();
  });
});
