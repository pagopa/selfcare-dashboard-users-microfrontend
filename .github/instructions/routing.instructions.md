---
applyTo: "src/routes.tsx,src/remotes/Routing*.tsx,src/microcomponents/dashboard-routes-utils.tsx,src/pages/**,src/decorators/**,src/utils/env.ts"
---

- This repository uses react-router v5: `Switch`, `Redirect`, `useHistory`, and
  `useParams`. Do not introduce v6 routing APIs.
- Declare routes in `DASHBOARD_USERS_ROUTES` in `src/routes.tsx`, with paths based
  on `ENV.ROUTES`. Build navigation URLs with `resolvePathVariables`.
- Keep specific routes before the `SUBPATH_DEFAULT` wildcard redirects.
- Institution and product routes have separate remote entry points.
  `RoutingUsers` renders `PARTY_USERS`; `RoutingProductUsers` renders
  `PARTY_PRODUCT_USERS`.
- `buildRoutes` supplies institution/product props and applies the host's
  `withProductRolesMap`, `withSelectedProductRoles`, and `withSelectedProduct`
  decorators according to route flags. Set flags to match page prop requirements;
  update the standalone dashboard decorators if the contract changes.
- The product-users landing page redirects to the institution users page with
  `#<productId>`. Preserve these deep links and the `UsersPage` tab/hash behavior.
- Permission checks use common-frontend `usePermissions` and `Actions`.
  Preserve both `ListProductUsers` and `ListAllProductUsers` access paths and
  existing redirects for users without access.
