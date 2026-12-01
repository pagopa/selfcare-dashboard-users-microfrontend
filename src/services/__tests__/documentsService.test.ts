import { DashboardApi } from '../../api/DashboardApiClient';
import { mockedParties } from '../../microcomponents/mock_dashboard/data/party';
import { mockedPartyProducts } from '../../microcomponents/mock_dashboard/data/product';
import { fetchDocumentStatus } from '../documentsService';

vi.mock('../../api/DashboardApiClient', () => ({
  DashboardApi: { getDocumentStatus: vi.fn() },
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

test('requests document status from the API when local mocks are disabled', async () => {
  vi.stubEnv('VITE_API_MOCK_PARTY_USERS', 'false');
  const response = {
    products: [{ productId: 'prod-io', contractUpdateInProgress: true }],
  };
  vi.mocked(DashboardApi.getDocumentStatus).mockResolvedValue(response);

  await expect(fetchDocumentStatus('institution-id', ['prod-io'])).resolves.toEqual(response);
  expect(DashboardApi.getDocumentStatus).toHaveBeenCalledExactlyOnceWith('institution-id', [
    'prod-io',
  ]);
});

test.each([
  ['onboarded', ['prod-io', 'prod-pn']],
  ['3', ['prod-io']],
])('provides a pending contract scenario for local institution %s', async (partyId, pendingIds) => {
  vi.stubEnv('VITE_API_MOCK_PARTY_USERS', 'true');
  const party = mockedParties.find((item) => item.partyId === partyId);
  const productIds = mockedPartyProducts
    .filter(
      (product) =>
        product.contractEnabled &&
        party?.products.some(
          (item) => item.productId === product.id && item.productOnBoardingStatus === 'ACTIVE'
        )
    )
    .map((product) => product.id);

  await expect(fetchDocumentStatus(partyId, productIds)).resolves.toEqual({
    products: pendingIds.map((productId) => ({
      productId,
      contractUpdateInProgress: true,
    })),
  });
  expect(DashboardApi.getDocumentStatus).not.toHaveBeenCalled();
});

test('limits mock statuses to the requested products', async () => {
  vi.stubEnv('VITE_API_MOCK_PARTY_USERS', 'true');

  await expect(fetchDocumentStatus('onboarded', ['prod-io'])).resolves.toEqual({
    products: [{ productId: 'prod-io', contractUpdateInProgress: true }],
  });
  await expect(fetchDocumentStatus('unknown-institution', ['prod-io'])).resolves.toEqual({
    products: [],
  });
});
