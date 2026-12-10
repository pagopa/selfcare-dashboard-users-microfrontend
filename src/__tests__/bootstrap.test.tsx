import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { AppRouting } from '../bootstrap';
import { DashboardMicrofrontendPageProps } from '../microcomponents/dashboard-routes-utils';
import { ENV } from '../utils/env';

vi.mock('../remotes/RoutingUsers', () => ({ default: () => <div>Institution users</div> }));
vi.mock('../remotes/RoutingProductUsers', () => ({ default: () => <div>Product users</div> }));

test.each([
  ['/dashboard/party/users', 'Institution users'],
  ['/dashboard/party/users/user-1', 'Institution users'],
  ['/dashboard/party/product/users', 'Product users'],
  ['/dashboard/party/product/users/user-1', 'Product users'],
])('renders the standalone remote at %s', (path, content) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route
          path={`${ENV.ROUTES.OVERVIEW}/*`}
          element={<Routes>{AppRouting({} as DashboardMicrofrontendPageProps)}</Routes>}
        />
      </Routes>
    </MemoryRouter>
  );
  expect(screen.getByText(content)).toBeInTheDocument();
});
