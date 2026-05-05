# Journey Builder — React Coding Challenge

Renders the forms from an Avantos action-blueprint DAG and lets you configure a
prefill mapping for each field. A field can be prefilled from:

- **Direct dependencies** — fields on forms the selected form directly depends on.
- **Transitive dependencies** — fields on forms it transitively depends on.
- **Global properties** — Action / Client Organization properties (stand-in data).

The set of prefill sources is **pluggable** — adding a new one is a single new
file plus one line of registration. See [Adding a new prefill data source](#adding-a-new-prefill-data-source).

---

## Running locally

You need two things running side by side: the mock server and this app.

### 1. Start the mock server

```bash
git clone https://github.com/mosaic-avantos/frontendchallengeserver.git
cd frontendchallengeserver
npm install
npm start
# serves http://localhost:3000
```

### 2. Start the app

```bash
cd journey-builder
npm install
cp .env.example .env   # adjust if your mock server isn't on :3000
npm run dev
```

Open the URL Vite prints. You should see the list of forms on the left; click
one to see its prefill mapping panel.

### Environment variables (`.env`)

| Var | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:3000` | Mock server origin. |
| `VITE_TENANT_ID` | `123` | Path param for the graph endpoint. |
| `VITE_BLUEPRINT_ID` | `bp_456` | Path param for the graph endpoint. |

The app calls
`GET ${VITE_API_BASE_URL}/api/v1/${VITE_TENANT_ID}/actions/blueprints/${VITE_BLUEPRINT_ID}/graph`.

---

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with HMR. |
| `npm run build` | Type-check + production build into `dist/`. |
| `npm run preview` | Serve the production build. |
| `npm test` | Run the Vitest test suite once. |
| `npm run test:watch` | Re-run tests on change. |
| `npm run typecheck` | `tsc -b --noEmit` across the project references. |
| `npm run lint` | ESLint with `--max-warnings 0`. |
| `npm run format` | Prettier write. |

---

## Architecture

```
src/
  api/         Wire types and a thin fetch client (`fetchActionBlueprintGraph`).
  domain/      Pure graph utilities: `buildGraphIndex`, `getParents`,
               `getTransitiveAncestors`, `getFormForNode`, `getFieldsForForm`.
  state/       `MappingsProvider` (Context + useReducer) holds the prefill
               mapping per (nodeId, fieldKey).
  prefill/     The pluggable data-source layer (see below).
  components/  UI: `FormsList`, `FormDetail`, `FieldRow`, `PrefillPickerModal`.
  App.tsx      Wires fetch → graph index → UI.
```

The graph DAG is consumed via `node.data.prerequisites` (the source of truth in
the API; `edges` mirrors it). Forms are looked up by `node.data.component_id`
because **multiple nodes can reference the same form** in this API — the graph
index keys node-id → form lookups so traversal stays correct in that case.

Mappings live entirely in client state for this exercise: there's no persist
endpoint in the API docs.

---

## Adding a new prefill data source

The picker and the field row never branch on source type. Each source is a
self-contained module that:

1. Decides what groups/options to surface for a given selected node.
2. Owns the `MappingRef.payload` shape it produces.
3. Renders a chosen ref back as a label.

### Step 1 — Implement `PrefillSource`

Create a new file under [`src/prefill/sources/`](src/prefill/sources/), e.g.
`myCoolSource.ts`:

```ts
import type { MappingRef } from '@/domain/types';
import type { PrefillSource } from '../types';

interface MyPayload {
  // Whatever you need to remember to render the label later.
  exampleKey: string;
}

export const myCoolSource: PrefillSource = {
  id: 'my-cool-source',          // must be unique among registered sources
  label: 'My cool source',       // section header in the picker

  getGroups(ctx) {
    // ctx.graph: GraphIndex (parents, ancestors, nodes by id, forms by id)
    // ctx.selectedNodeId: which node the user is configuring
    return [
      {
        id: 'my-cool-source:demo',
        label: 'Demo group',
        options: [
          {
            id: 'demo:greeting',
            label: 'Greeting',
            preview: 'string',
            ref: {
              sourceId: 'my-cool-source',
              payload: { exampleKey: 'hello' } satisfies MyPayload,
            } satisfies MappingRef,
          },
        ],
      },
    ];
  },

  formatLabel(ref) {
    const payload = ref.payload as MyPayload;
    return `My cool source.${payload.exampleKey}`;
  },
};
```

### Step 2 — Register it

Add it to `PREFILL_SOURCES` in [`src/prefill/registry.ts`](src/prefill/registry.ts):

```ts
import { myCoolSource } from './sources/myCoolSource';

export const PREFILL_SOURCES: readonly PrefillSource[] = [
  directDependenciesSource,
  transitiveDependenciesSource,
  globalPropertiesSource,
  myCoolSource, // <— here
];
```

That's it. The picker modal will pick it up on its next render and the field
row will route any of its mappings through your `formatLabel`.

### Tips

- **Sharing logic between sources**: see
  [`src/prefill/sources/formField.ts`](src/prefill/sources/formField.ts) — the
  direct and transitive sources are both built from one factory that takes a
  `selectNodeIds` function. If your source produces "fields of *some* set of
  upstream nodes", reuse it.
- **Test your source**: pair-tests live alongside the sources. Use the diamond
  fixture in [`test/fixtures/graphFactory.ts`](test/fixtures/graphFactory.ts)
  for known parent / ancestor expectations.

---

## Testing

```
npm test
```

| Layer | What's covered |
| --- | --- |
| `domain/graph.test.ts` | Parents, ancestors on diamond / chain / shared-form / self-loop. |
| `state/mappingsReducer.test.ts` | `SET_MAPPING`, `CLEAR_MAPPING`, `RESET`. |
| `prefill/sources/*.test.ts` | Each source produces correct groups + `formatLabel` round-trip. |
| `prefill/registry.test.ts` | Unique source ids; `resolveMappingLabel` delegates correctly. |
| `components/FieldRow.test.tsx` | Empty / set / clear states. |
| `components/PrefillPickerModal.test.tsx` | Source sections, option selection, close behaviors. |
| `App.test.tsx` | End-to-end with `msw`: fetch → list → pick → render → clear. |

---

## Out of scope (per the prompt)

- Persisting mappings (no save endpoint exists in the docs).
- Rendering the DAG visually as a node-based UI.
- Real Action / Client Organization Properties content.
- Polished design — Tailwind utilities only, kept functional.
