# Copilot Instructions

This React/TypeScript microfrontend provides user listing, details, role assignment,
creation, editing, and deletion for `pagopa/selfcare-dashboard-frontend`.
The root [`AGENTS.md`](../AGENTS.md) provides the general agent guide.

## Scoped instructions

Read the relevant path-specific rules when working in these areas:

| Area | Instructions |
| --- | --- |
| API integration, services, and mocks | [api.instructions.md](instructions/api.instructions.md) |
| Routes, navigation, and route decorators | [routing.instructions.md](instructions/routing.instructions.md) |
| Remote contracts, shared context, and standalone harness | [mfe.instructions.md](instructions/mfe.instructions.md) |
| Unit/component tests | [tests.instructions.md](instructions/tests.instructions.md) |
| Translation resources | [locale.instructions.md](instructions/locale.instructions.md) |

## Build, test, and lint

Use Yarn and the Node version specified in `.node-version`.

| Task | Command from repository root |
| --- | --- |
| Initial setup | `yarn install`, then `yarn generate` |
| Local development | `yarn start` |
| Production build | `yarn build` |
| Preview built output | `yarn preview` |
| Type checking | `yarn tsc --noEmit` |
| All unit/component tests | `yarn test` |
| One test file | `yarn test src/services/__tests__/usersService.test.ts` |
| A named test within a file | `yarn test src/services/__tests__/usersService.test.ts -t "<test name>"` |
| Coverage | `yarn test:coverage` |
| Lint | `yarn lint` |
| Lint with fixes | `yarn lint-autofix` |
| Format selected files | `yarn prettier --write <files>` |
| Generate both API clients | `yarn generate` |
| Generate dashboard client | `yarn generate:api-b4f-dashboard` |
| Generate onboarding client | `yarn generate:api-onboarding` |

`yarn build` runs API generation through its `prebuild` hook before TypeScript and
Vite. Generated TypeScript under `src/api/generated/` is ignored by Git; generation
also updates the Swagger intermediates under `openApi/generated-*`.
CI runs the build, lint, and coverage commands.

Playwright has its own package and configuration in `e2e/`: run `yarn install`
there for initial setup, then `yarn playwright test --project=chromium`.
Use `yarn playwright test tests/<file>.spec.ts --project=chromium` for one spec,
or `yarn playwright test --ui` for interactive execution.

## Host and microfrontend architecture

- `vite.config.ts` configures Module Federation under the name `selfcareUsers`,
  exposing `./RoutingUsers` and `./RoutingProductUsers`. Shared React, Redux,
  router, UI, and common-frontend dependencies are singletons.
- The host supplies `history`, Redux `store`, `i18n`, theme, `CONFIG`, the selected
  institution (`party`), products, active products, product map, and decorators.
  Their interfaces live in `src/microcomponents/dashboard-routes-utils.tsx`;
  preserve compatibility with the host's shared models.
- `RemotePage` installs the supplied providers, merges translation resources,
  and initializes `ENV.STORE`, `ENV.i18n`, and common-frontend configuration.
- `src/routes.tsx` declares institution-wide and product-specific route trees.
  `buildRoutes` applies host-provided decorators and supplies page props.
- Data flows from pages/hooks through domain services, API wrappers, and
  generated clients. Services own local mock selection and model conversion.
- Standalone development is bootstrapped by `src/bootstrap.tsx` using the mock
  dashboard under `src/microcomponents/mock_dashboard/`. Vite serves it on port
  3001. Its local store and fixtures simulate the context normally supplied by
  the host.

## Cross-cutting conventions

- Authorization uses `usePermissions` with `Actions` from common-frontend.
  Preserve the distinct `ListProductUsers` and `ListAllProductUsers` paths.
  `isPagoPaUser()` identifies Backstage behavior, which uses different users
  endpoints and presentation. SEND legal-entity (`prod-pn-pg`) behavior also has
  dedicated handling.
- Shared errors, loading overlays, notifications, and navigation interception
  come from `@pagopa/selfcare-common-frontend`; the design system is
  `@pagopa/mui-italia`.
- User tables use common-frontend `useFakePagination`; services adapt fetched
  arrays to `PageResource`, and the page supports incremental per-product
  loading. Do not assume table paging is server-side.
- UI copy uses `useTranslation`/`Trans` and must have matching keys in all five
  locale files. Resources are merged into the host's `translation` namespace.
- ESLint enforces immutable data, no `let`, `Array<T>` types, import ordering,
  and handled promises. Match nearby code and preserve existing line endings
  when formatting files.
- Pull requests use `.github/PULL_REQUEST_TEMPLATE.md`.
