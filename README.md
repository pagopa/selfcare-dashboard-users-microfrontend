# SelfCare dashboard users

The users microfrontend for the
[SelfCare dashboard](https://github.com/pagopa/selfcare-dashboard-frontend).
It provides user lists, user details, role assignment, and flows for adding,
editing, and removing users.

The application uses React, TypeScript, and Vite Module Federation. It can run
inside the dashboard or independently with a development dashboard harness.

## Getting started

Use the Node version in [`.node-version`](.node-version) and Yarn.

```sh
yarn install
yarn generate
yarn start
```

API generation is required after a fresh checkout because generated TypeScript
clients are not committed. The development server runs at
<http://localhost:3001>.

To open the users page with the development dashboard, visit
<http://localhost:3001/dashboard/onboarded/users>. The harness supplies a
development user and institution/product fixtures without running the host app.

## Local API mocks

Set these switches in `.env.development.local` to use local users and groups
responses, then restart the development server:

```dotenv
VITE_API_MOCK_PARTY_USERS=true
VITE_API_MOCK_PARTY_GROUPS=true
```

The users switch also enables document-status mocks. Available pending-contract
examples are:

| Page | Scenario |
| --- | --- |
| `/dashboard/onboarded/users` | Pending updates for App IO and Piattaforma Notifiche |
| `/dashboard/3/users` | Pending update for App IO |

Institution and product fixtures are in
`src/microcomponents/mock_dashboard/data/`; API response fixtures are in
`src/services/__mocks__/`. Product access in the harness depends on the
institution's active onboardings and product permissions.

To use real backend responses, set the relevant mock switch to `false` and
configure `VITE_URL_API_DASHBOARD` and `VITE_URL_API_ONBOARDING_V2` for your
environment. Available frontend configuration is defined in `src/utils/env.ts`.

## Dashboard integration

The federation name is `selfcareUsers`, with these remote exports:

| Export | Purpose |
| --- | --- |
| `selfcareUsers/RoutingUsers` | Institution-wide user routes |
| `selfcareUsers/RoutingProductUsers` | Product-specific user routes |

The host provides navigation history, Redux store, i18n, theme, configuration,
institution/product data, and route decorators. The interfaces are defined in
[`dashboard-routes-utils.tsx`](src/microcomponents/dashboard-routes-utils.tsx).
`RemotePage` connects these shared dependencies to the users pages.

Route definitions live in `src/routes.tsx`. Product landing pages link to the
institution users page with a product hash, for example
`/dashboard/onboarded/users#prod-io`.

The host README also documents the
[shared models](https://github.com/pagopa/selfcare-dashboard-frontend#data-and-modeltypes-shared-with-remotes-micro-frontend)
and
[microfrontend props](https://github.com/pagopa/selfcare-dashboard-frontend#props-to-configure-dashboard-micro-frontends-pages).

## Build and API generation

```sh
yarn build
yarn preview
```

The build regenerates API clients, type-checks the application, and produces
the Vite bundle in `dist/`. Preview serves the built output on port 3001.
The standalone development harness is loaded only in development mode.

API specifications are in `openApi/`. To regenerate clients without building:

```sh
yarn generate                       # dashboard and onboarding clients
yarn generate:api-b4f-dashboard      # dashboard only
yarn generate:api-onboarding         # onboarding only
```

The scripts convert OpenAPI specifications to Swagger, generate TypeScript
clients, and apply the repository's generation fixes.

## Unit tests and code checks

```sh
yarn test
yarn test src/services/__tests__/usersService.test.ts
yarn test src/services/__tests__/usersService.test.ts -t "Test fetchPartyProductUser"
yarn test:coverage
yarn tsc --noEmit
yarn lint
```

Tests use Vitest, jsdom, and React Testing Library. Use `yarn lint-autofix` for
automatic lint fixes or `yarn prettier --write <files>` to format selected files.
CI runs the production build, lint, and coverage suite, plus Danger when configured.

## Browser tests

Playwright tests have a separate package under `e2e/`:

```sh
cd e2e
yarn install
yarn playwright test --project=chromium
yarn playwright test tests/modify-user-email.spec.ts --project=chromium
yarn playwright test --ui
```

The current specs target the development SelfCare environment and its login flow;
check the target URLs and required test-account access before running them.
The Playwright configuration does not start a local application server.

## Contributing

Use the [pull request template](.github/PULL_REQUEST_TEMPLATE.md) to describe
the changes, their motivation, and any relevant screenshots or documentation
updates.
