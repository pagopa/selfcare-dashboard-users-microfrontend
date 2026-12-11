import { waitFor } from '@testing-library/react';
import { createMemoryHistory } from 'history';
import type { ComponentType } from 'react';
import type { withUserRegistryProps } from '../../../decorators/withUserRegistry';
import { mockedParties } from '../../../microcomponents/mock_dashboard/data/party';
import { mockedUserRegistry } from '../../../services/__mocks__/usersService';
import { renderWithProviders } from '../../../utils/test-utils';
import EditUserRegistryProductPage from '../EditUserRegistryProductPage';

vi.mock('../../../decorators/withUserRegistry', () => ({
  __esModule: true,
  default: (Component: ComponentType<any>) => Component,
}));

test('should redirect to the user registry edit page', async () => {
  const party = mockedParties[0];
  const history = createMemoryHistory({
    initialEntries: [`/dashboard/${party.partyId}/product-id/users/${mockedUserRegistry.id}/edit`],
  });

  const Page = EditUserRegistryProductPage as ComponentType<Readonly<withUserRegistryProps>>;

  renderWithProviders(
    <Page party={party} user={mockedUserRegistry} />,
    undefined,
    history
  );

  await waitFor(() => {
    expect(history.location.pathname).toBe(
      `/dashboard/${party.partyId}/users/${mockedUserRegistry.id}/edit`
    );
  });
});
