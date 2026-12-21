# Decision log — Character Catalog (Task 2)

## 2026-12-21 — Architecture & Setup

- **Did:** Created working branch `routing_rostn` from `routing`, installed `react-router`, and defined architectural decisions for routing, URL schema, API, and E2E testing.
- **Options considered:**
  - Router: React Router vs TanStack Router (criteria: nested layout/Outlet API, search/route params handling, learning curve, ecosystem fit; ref: `docs/router.md`).
  - React Router mode: Declarative mode vs Data mode (criteria: app scale, component-level loading/error control, test mocking simplicity; ref: `docs/router.md`).
  - URL schema: Query params (`/?page=1&search=...` + `/character/:id?page=1&search=...`) vs path-only segments (`/:page/:id`) (criteria: bookmarkable links, preserving pagination/search while viewing details; ref: `docs/router.md`).
  - E2E structure: Inline user-journey specs in `e2e/` vs Page Object classes (criteria: clarity for small SPA, user-visible assertions against `pnpm preview`; ref: `docs/README.md`).
- **Decision & justification:** Selected React Router in Declarative mode, query-driven pagination/search (`/?page=1&search=...`) with nested `/character/:id` detail route, Rick & Morty API, and inline Playwright E2E specs for straightforward setup, URL state persistence, and clean test mocking.
- **Concepts explained:** Nested layouts with `Outlet`, URL as the single source of truth (`useSearchParams`, `useParams`), and SPA routing requirements.
- **TODO:** Implement types and API client, configure route tree and Layout, build catalog/detail/About/404 pages, and add unit + E2E tests.

## 2026-12-21 — Implementation & Testing

- **Did:** Implemented Rick & Morty API client (`src/services/rickAndMortyApi.ts`), TypeScript models (`src/types/character.ts`), shared `Layout` with `Outlet`, `CharactersPage` with URL-synced pagination and search, `CharacterDetailPage`, `AboutPage`, `NotFoundPage`, unit tests (`src/App.test.tsx`), and Playwright E2E tests (`e2e/catalog.spec.ts`).
- **Options considered:** Unit test network mocking via `vi.spyOn(globalThis, 'fetch')` vs MSW; E2E route interception via `page.route` vs live API requests (criteria: deterministic execution without external rate-limit flakiness; ref: `docs/README.md`).
- **Decision & justification:** Mocked network calls in both Vitest (`vi.spyOn`) and Playwright (`page.route`) so unit coverage thresholds and headless E2E user journeys run deterministically offline and in CI.
- **Concepts explained:** SPA client-side navigation (`Link`/`NavLink` vs full page reloads), request cancellation on route/query change (`AbortController`), and handling 404 search responses from Rick & Morty API.
- **TODO:** Run `pnpm format:fix`, `pnpm lint`, `pnpm coverage`, `pnpm e2e`, and `pnpm build`, then deploy and open PR into `routing`.
