---
applyTo: "**/__tests__/**,src/**/*.test.{ts,tsx},src/setupTests.ts,vitest.config.ts"
---

- Use Vitest globals (`vi`, `test`, `describe`, `expect`, lifecycle hooks) without
  importing them. Unit/component tests run in jsdom with React Testing Library.
- Tests live in `__tests__` near the implementation. Mock the service boundary
  for UI tests; test API delegation and local mock selection in service tests.
  Reusable implementations live in sibling `__mocks__` directories.
- `vitest.config.ts` clears, resets, and restores mocks between tests. Reinstall
  required mock implementations in `beforeEach`; do not rely on a prior test's
  mock setup. Restore environment overrides with `vi.unstubAllEnvs()`.
- `src/setupTests.ts` installs jest-dom and Italian i18n resources. UI text
  assertions normally use Italian.
- For integration tests, use a real `createStore()` with `<Provider>` and the
  project `HistoryRouter` with `createMemoryHistory` from `history`. When testing
  a remote route, mount it under the same host route context used in production;
  do not add a nested router. The remote rendering helper in
  `src/remotes/__tests__/RenderComponents/RenderComponentUser.test.tsx`
  demonstrates the mock-dashboard wiring.
- Supply realistic product permissions for permission-dependent pages. The
  standalone dashboard maps `userProductActions` into the permissions store.
- Run one file with `yarn vitest run <path>` or a named test with
  `yarn vitest run <path> -t "<name>"`. `yarn test:coverage` runs the coverage suite.
  Playwright is a separate package under `e2e/` and is excluded from Vitest.
