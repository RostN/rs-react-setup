# Decision log — Mini-shop (Task 3)

## Session 1 — Architectural Decisions

- **State Management:** Chose **Redux Toolkit** over Zustand because its structured slice-based architecture feels clearer and more predictable (and pairs naturally with RTK Query in Task 4).

- **Routing:** Chose **React Router** to provide clean multi-page navigation and verify that cart state persists across route changes.

- **Store Shape & Slices:**
  - `products` slice: stores catalog items fetched from FakeStore API along with `loading` and `error` states.
  - `cart` slice: stores normalized references `{ productId, quantity }` to avoid duplicating product details.
  - Derived values (`totalCount`, `totalPrice`) are computed via memoized selectors (`createSelector`) rather than stored in state.
  - Edge case: decrementing item quantity below `1` removes the item from the cart.

- **Context vs Store Rationale:**
  - **Theme in Context:** Theme changes infrequently and affects the entire UI globally, where re-rendering all theme consumers is expected.
  - **Cart in Redux Store:** Cart state updates frequently (adding items, changing quantities). Redux supports selective subscriptions via selectors (`useSelector`), ensuring only components subscribed to the changed slice re-render instead of the whole component tree.

## 2026-12-26 — Cart Persistence Strategy

- **Did:** Decided on the mechanism for syncing cart state to `localStorage`.
- **Options considered:** `store.subscribe()` at the Redux store level vs a custom hook / `useEffect` in React components (`docs/state-management.md`).
- **Decision & justification:** Chose `store.subscribe()` because keeping persistence logic directly at the store level is easier to understand and works independently of the UI tree.

## 2026-12-26 — Routing & E2E Network Strategy

- **Did:** Planned page layout, navigation structure, and Playwright network handling strategy.
- **Options considered:** Two-route layout (`/` Catalog + `/cart` Cart) vs single-page view (`docs/router.md`); mocking API responses via `page.route` vs hitting live FakeStore API in Playwright (`docs/README.md`).
- **Decision & justification:**
  - Chose the two-route layout (`/` and `/cart`) with a shared header because it is the simplest structure to navigate and verify cart persistence.
  - Chose mocking via `page.route` for E2E tests because the external API might be unavailable or unreliable during test runs.

## 2026-12-26 — Unit & E2E Tests

- **Did:** Added Vitest + React Testing Library unit/integration tests for Redux store, selectors, `localStorage` persistence, `ThemeContext`, and UI flows, plus Playwright E2E specs with mocked FakeStore API routes.
- **Options considered:** Unit-testing reducers/selectors directly + RTL component integration tests; Playwright specs with mocked `page.route` responses (`docs/README.md`).
- **Decision & justification:** Covered store logic, derived selectors, persistence edge cases, and full user journeys (add to cart, quantity updates, navigation/reload persistence, theme toggle).
