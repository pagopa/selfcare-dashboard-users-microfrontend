---
applyTo: "src/routes.tsx,src/remotes/Routing*.tsx,src/microcomponents/dashboard-routes-utils.tsx,src/pages/**,src/decorators/**,src/utils/env.ts"
---

- This repository uses React Router v7 APIs from `react-router`: `Routes`,
  `Route`, `Navigate`, `useNavigate`, and `useParams`. Do not use v5 APIs such
  as `Switch`, `Redirect`, or `useHistory`.
- The host owns the router context. Remote entry points reuse that context and
  must not create a nested `Router`. Build remote route paths relative to the
  host mount path, using the existing `ENV.ROUTES` values and route helpers.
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
- Apply decorators inside a stable route-content component and keep standalone
  decorator functions stable so query changes do not remount pages or discard
  form/filter state. Updated page data must still reach the decorated page.
- The product-users landing page redirects to the institution users page with
  `#<productId>`. Preserve these deep links and the `UsersPage` tab/hash behavior.
- Permission checks use common-frontend `usePermissions` and `Actions`.
  Preserve both `ListProductUsers` and `ListAllProductUsers` access paths and
  existing redirects for users without access.
