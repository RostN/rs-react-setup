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
