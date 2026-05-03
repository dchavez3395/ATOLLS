# Atolls Frontend Interview Prep

Interactive technical interview practice for a Frontend Engineer / Junior Frontend Engineer role at Atolls in Winnipeg. The app focuses on Vue 3, Vue 2 to Vue 3 migration, Vite migration, TypeScript, GraphQL/Apollo-style data, Pinia, testing, browser performance, CSS/responsive UI, architecture, Git/CI, and collaboration.

## Stack

- Vue 3 + Vite + TypeScript
- Pinia + Vue Router
- Vitest + Vue Test Utils
- Scoped Vue component CSS plus global design tokens
- Static typed TypeScript content
- Mocked GraphQL/Apollo-style product query layer
- localStorage progress persistence

## Commands

```bash
npm install
npm run dev
npm test
npm run build
npm run preview
```

## Routes

- `/` Dashboard with progress, topic counts, weak areas, and recommended next topic.
- `/quiz` Multiple-choice quiz mode with topic/difficulty filters, scoring, and explanations.
- `/code-practice` Code-writing exercises with starter code, hints, expected solutions, criteria, mistakes, and follow-ups.
- `/scenarios` Open-ended scenario practice with strong and weak answer guides.
- `/live-case` A 15/30/60-minute product discovery live-case challenge with a working mocked product grid.
- `/study-guide` Condensed topic notes, interview phrasing, code examples, mistakes, and signals.
- `/mock-interview` Randomized simulator with 5 MCQs, 2 code exercises, 2 scenarios, and 1 behavioral prompt.

## Content

The typed question bank includes:

- 120 multiple-choice questions
- 40 code exercises
- 40 scenario questions
- 1 complete live-case challenge
- 10 behavioral STAR-format prompts

The content is tailored to shopping-platform frontend work: product grids, saved products, filters, GraphQL query shape, Apollo cache behavior, Vue migration risk, responsive product cards, loading/error/empty states, and collaboration with PMs, designers, and backend engineers.

## Architecture

The app keeps content, state, data access, and views separate:

- `src/data` contains typed interview content and topic metadata.
- `src/graphql` contains an Apollo-style mocked product query layer.
- `src/stores/progress.ts` owns progress, quiz answers, weak-topic misses, saved products, and localStorage persistence.
- `src/utils` contains pure filtering, scoring, and mock-interview generation helpers.
- `src/components` contains reusable UI such as filters, question cards, code blocks, product cards, and the live-case product discovery demo.
- `src/views` contains route-level screens.

## Mocked GraphQL/Apollo Layer

`queryProducts` applies search, category, sort, and pagination against in-memory products. `fetchProducts` simulates latency and errors. `useProductsQuery` exposes an Apollo-like surface:

```ts
const query = useProductsQuery(variables);
query.data.value;
query.loading.value;
query.error.value;
query.refetch();
```

The live-case route uses this layer to demonstrate realistic loading, error, empty, success, pagination, and saved-product behavior without a backend.

## Adding Questions

Add typed entries to:

- `src/data/questionBank.ts` for MCQs
- `src/data/codeExercises.ts` for code prompts
- `src/data/scenarios.ts` for scenario prompts
- `src/data/studyGuide.ts` for notes
- `src/data/behavioral.ts` for STAR prompts

Use existing `Topic` and `Difficulty` values from `src/data/types.ts` so filters, dashboards, and mock interviews update automatically.

## Study Plan

1. Vue 3 fundamentals: ref/reactive, computed/watch, composables, lifecycle, provide/inject, template refs.
2. Vue migration: Options API to Composition API, Vuex to Pinia, event bus replacement, v-model changes, filters removal, migration-build strategy.
3. Vite migration: ESM, env variables, assets, aliases, dynamic imports, CommonJS interop, production build differences.
4. GraphQL/Apollo: query variables, fragments, normalized cache, optimistic updates, cursor pagination, partial data, avoiding over-fetching.
5. Pinia: global versus local state, store APIs, persistence, cross-tab sync, testing stores.
6. Testing: Vitest, Vue Test Utils, async testing, mocking GraphQL, accessibility-oriented assertions, unit/integration boundaries.
7. Browser performance: critical rendering path, event loop, layout thrashing, image optimization, bundle splitting, virtual lists, Core Web Vitals.
8. CSS/responsive: grid/flex, container queries, scoped CSS, focus states, semantic HTML, mobile product-card usability.
9. Architecture: feature boundaries, API layer, composables, error fallback patterns, migration risk registers, technical debt tradeoffs.
10. UI/UX and collaboration: loading/empty/error states, search debounce, optimistic UI, filter UX, PM/design/backend communication.

## Verification Targets

The included tests cover quiz answer behavior, scoring and filtering helpers, code exercise rendering, mock interview generation, progress store behavior, mocked GraphQL queries, and product card accessibility/save behavior.
