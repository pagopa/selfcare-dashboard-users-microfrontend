import { Route } from 'react-router';
import './locale';
import { DashboardMicrofrontendPageProps } from './microcomponents/dashboard-routes-utils';
import RoutingProductUsers from './remotes/RoutingProductUsers';
import RoutingUsers from './remotes/RoutingUsers';
import { DASHBOARD_USERS_ROUTES } from './routes';
import { ENV } from './utils/env';

if (process.env.NODE_ENV === 'development') {
  // eslint-disable-next-line functional/immutable-data
  (window as any).AppRouting = (props: DashboardMicrofrontendPageProps) => [
    <Route
      key="RoutingUsers"
      path={`${ENV.ROUTES.USERS}/*`}
      element={<RoutingUsers {...props} />}
    />,
    <Route
      key="RoutingProductUsers"
      path={`${ENV.ROUTES.PRODUCT_USERS}/*`}
      element={<RoutingProductUsers {...props} />}
    />,
  ];
  // eslint-disable-next-line functional/immutable-data
  (window as any).appRoutes = DASHBOARD_USERS_ROUTES;
  import('./microcomponents/mock_dashboard/indexMicrofrontend');
}
