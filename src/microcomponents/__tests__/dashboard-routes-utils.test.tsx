import { act, render, screen, fireEvent } from '@testing-library/react';
import { createMemoryHistory } from 'history';
import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router';
import HistoryRouter from '../../utils/HistoryRouter';
import { buildRoutes, DashboardDecoratorsType } from '../dashboard-routes-utils';
import { RoutesObject } from '../../routes';
import { mockedParties } from '../mock_dashboard/data/party';

test('preserves decorated page state on query navigation and passes updated page props', () => {
  const onMount = vi.fn();
  const Page = ({ products }: { products: Array<{ id: string }> }) => {
    const [filter, setFilter] = useState('');
    useEffect(() => {
      onMount();
    }, []);
    return (
      <>
        <input
          aria-label="Filter"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        />
        <div>{products[0]?.id}</div>
      </>
    );
  };
  const identity = (Component: React.ComponentType<any>) => Component;
  const decorators: DashboardDecoratorsType = {
    withProductRolesMap: (Component) => (props) => <Component {...props} />,
    withSelectedProduct: identity,
    withSelectedProductRoles: identity,
  };
  const routes: RoutesObject = {
    USERS: { path: '/dashboard/:partyId/users', component: Page, withProductRolesMap: true },
  };
  const history = createMemoryHistory({ initialEntries: ['/dashboard/party/users'] });
  const renderRoutes = (products: Array<any>) => (
    <HistoryRouter history={history}>
      <Routes>
        <Route
          path="/dashboard/:partyId/*"
          element={
            <Routes>
              {buildRoutes(
                mockedParties[0],
                products,
                [],
                {},
                decorators,
                routes,
                '/dashboard/:partyId'
              )}
            </Routes>
          }
        />
      </Routes>
    </HistoryRouter>
  );
  const { rerender } = render(renderRoutes([{ id: 'first' }]));
  fireEvent.change(screen.getByLabelText('Filter'), { target: { value: 'saved filter' } });
  act(() => history.push('/dashboard/party/users?page=2'));
  rerender(renderRoutes([{ id: 'updated' }]));

  expect(screen.getByLabelText('Filter')).toHaveValue('saved filter');
  expect(screen.getByText('updated')).toBeInTheDocument();
  expect(onMount).toHaveBeenCalledTimes(1);
});
