import { Routes } from 'react-router';
import { DASHBOARD_USERS_ROUTES } from '../routes';
import {
  buildRoutes,
  DashboardMicrofrontendPageProps,
} from '../microcomponents/dashboard-routes-utils';
import { ENV } from '../utils/env';
import RemotePage from './RemotePage';

const RoutingProductUsers = ({
  history,
  store,
  i18n,
  theme,
  party,
  products,
  activeProducts,
  productsMap,
  decorators,
  CONFIG,
}: DashboardMicrofrontendPageProps) => (
  <RemotePage store={store} history={history} i18n={i18n} theme={theme} CONFIG={CONFIG}>
    <Routes>
      {buildRoutes(
        party,
        products,
        activeProducts,
        productsMap,
        decorators,
        DASHBOARD_USERS_ROUTES.PARTY_PRODUCT_USERS.subRoutes,
        ENV.ROUTES.PRODUCT_USERS
      )}
    </Routes>
  </RemotePage>
);

export default RoutingProductUsers;
