---
applyTo: "vite.config.ts,src/remotes/**,src/microcomponents/**,src/model/**,src/redux/**,src/bootstrap.tsx,src/index.js"
---

- This is the `selfcareUsers` Module Federation remote, not the dashboard host.
  Keep the exposed names `./RoutingUsers` and `./RoutingProductUsers` compatible
  with the host's imports.
- The shared interfaces are in `src/microcomponents/dashboard-routes-utils.tsx`.
  The host supplies history, store, theme, i18n, `CONFIG`, institution/products,
  and decorators. Model types are shared contracts with the dashboard; coordinate
  incompatible changes with consuming hosts rather than changing them locally
  in isolation.
- `RemotePage` installs host-provided providers, merges translations, and sets
  `ENV.STORE`, `ENV.i18n`, and common-frontend configuration. Do not create
  independent providers/state instances inside remote pages.
- Keep shared dependencies singleton in `vite.config.ts`, especially React,
  Redux, router, MUI, i18next, and PagoPA common/design-system packages.
- `src/bootstrap.tsx` loads the standalone mock dashboard in development.
  Its store, theme, user, and fixtures simulate the host; production remotes use
  the real host context. Update the harness alongside changes to remote props.
- Standalone `AppRouting` paths are relative to `ENV.ROUTES.OVERVIEW`. Pass the
  store to `HistoryRouter` to bridge history blocking to the shared unload
  confirmation modal; production navigation protection belongs to the host.
- The harness derives active products from institution onboarding status and
  populates permissions from `userProductActions`. Product fixtures alone do
  not grant access or make a product active.
- Preserve host-controlled CDN deployment: Vite's production base depends on
  `VITE_URL_CDN`, while development serves from `/`.
