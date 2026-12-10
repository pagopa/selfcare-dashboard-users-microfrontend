import { render } from '@testing-library/react';
import { createMemoryHistory } from 'history';
import { Provider } from 'react-redux';
import { Route, Routes } from 'react-router';
import Router from '../../../utils/HistoryRouter';
import { DashboardMicrofrontendPageProps } from '../../../microcomponents/dashboard-routes-utils';
import App from '../../../microcomponents/mock_dashboard/App';
import { createStore } from '../../../redux/store';
import { DASHBOARD_USERS_ROUTES } from '../../../routes';
import { ENV } from '../../../utils/env';
import RoutingUsers from '../../RoutingUsers';

vi.mock('../../../services/usersService');
vi.mock('@pagopa/selfcare-common-frontend/lib/decorators/withLogin', () => ({
  __esModule: true,
  default: (Component: any) => Component,
}));

// eslint-disable-next-line functional/immutable-data
(window as any).appRoutes = DASHBOARD_USERS_ROUTES;

export const renderComponent = (
  injectedStore?: ReturnType<typeof createStore>,
  injectedHistory?: ReturnType<typeof createMemoryHistory>
) => {
  const store = injectedStore ? injectedStore : createStore();
  const history = injectedHistory ? injectedHistory : createMemoryHistory();

  const appRouting = (props: DashboardMicrofrontendPageProps) => [
    <Route
      key="RoutingUsers"
      path="users/*"
      element={<RoutingUsers {...props} />}
    />,
  ];

  render(
    <Router history={history}>
      <Provider store={store}>
        <Routes>
          <Route
            path={`${ENV.ROUTES.OVERVIEW}/*`}
            element={<App AppRouting={appRouting} store={store} history={history} />}
          />
        </Routes>
      </Provider>
    </Router>
  );
  return { store, history };
};

test('render test', async () => {
  await renderComponent();
});
