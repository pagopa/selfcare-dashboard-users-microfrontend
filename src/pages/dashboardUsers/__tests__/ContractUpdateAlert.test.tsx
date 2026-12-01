import { ThemeProvider } from '@mui/material';
import { theme } from '@pagopa/mui-italia';
import { usePermissions } from '@pagopa/selfcare-common-frontend/lib';
import { act, render as renderWithTestingLibrary, screen, waitFor } from '@testing-library/react';
import useErrorDispatcher from '@pagopa/selfcare-common-frontend/lib/hooks/useErrorDispatcher';
import { Actions } from '@pagopa/selfcare-common-frontend/lib/utils/constants';
import { ReactElement } from 'react';
import { DocumentStatusResource } from '../../../api/generated/b4f-dashboard/DocumentStatusResource';
import { StatusEnum } from '../../../api/generated/b4f-dashboard/ProductsResource';
import { Product } from '../../../model/Product';
import { fetchDocumentStatus } from '../../../services/documentsService';
import ContractUpdateAlert from '../components/ContractUpdateAlert';

vi.mock('../../../services/documentsService', () => ({
  fetchDocumentStatus: vi.fn(),
}));

vi.mock('@pagopa/selfcare-common-frontend/lib', () => ({
  usePermissions: vi.fn(),
}));

vi.mock('@pagopa/selfcare-common-frontend/lib/hooks/useErrorDispatcher', () => ({
  default: vi.fn(),
}));

const getDocumentStatus = vi.mocked(fetchDocumentStatus);
const addError = vi.fn();

const render = (ui: ReactElement) =>
  renderWithTestingLibrary(ui, {
    wrapper: ({ children }) => <ThemeProvider theme={theme}>{children}</ThemeProvider>,
  });

beforeEach(() => {
  vi.mocked(useErrorDispatcher).mockReturnValue(addError);
  vi.mocked(usePermissions).mockReturnValue({
    hasPermission: vi.fn().mockReturnValue(true),
    getProductPermissions: vi.fn(),
    getAllProductsWithPermission: vi.fn(),
    productPermissions: [],
  });
});

const product = (id: string, title: string, contractEnabled?: boolean): Product => ({
  id,
  title,
  contractEnabled,
  description: '',
  logo: '',
  urlBO: '',
  imageUrl: '',
  status: StatusEnum.ACTIVE,
  delegable: false,
});

const products = [
  product('prod-io', 'App IO', true),
  product('prod-pagopa', 'pagoPA', true),
  product('prod-pn', 'SEND', false),
  product('prod-interop', 'PDND'),
];

test('does not request document status without contract-enabled products', () => {
  render(<ContractUpdateAlert partyId="party-1" products={products.slice(2)} />);

  expect(getDocumentStatus).not.toHaveBeenCalled();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('batches only eligible products and shows the Figma copy only for in-progress updates', async () => {
  getDocumentStatus.mockResolvedValue({
    products: [
      { productId: 'prod-io', contractUpdateInProgress: true },
      { productId: 'prod-pagopa', contractUpdateRequired: true },
      { productId: 'prod-pn', contractUpdateInProgress: true },
    ],
  });
  render(<ContractUpdateAlert partyId="party-1" products={products} />);

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'C’è una richiesta di modifica in corso per il prodotto App IO. Ti consigliamo di non modificare gli utenti finché il contratto non è firmato e caricato, poiché le modifiche verrebbero annullate.'
  );
  expect(screen.getByRole('alert')).toHaveStyle({ backgroundColor: theme.colors.info[100] });
  expect(getDocumentStatus).toHaveBeenCalledExactlyOnceWith('party-1', ['prod-io', 'prod-pagopa']);
});

test('requests document status only for products with ViewContract permission', async () => {
  const hasPermission = vi.fn(
    (productId: string, action: string) =>
      action === Actions.ViewContract && productId === 'prod-pagopa'
  );
  vi.mocked(usePermissions).mockReturnValue({
    hasPermission,
    getProductPermissions: vi.fn(),
    getAllProductsWithPermission: vi.fn(),
    productPermissions: [],
  });
  getDocumentStatus.mockResolvedValue({
    products: [
      { productId: 'prod-io', contractUpdateInProgress: true },
      { productId: 'prod-pagopa', contractUpdateInProgress: true },
    ],
  });

  render(<ContractUpdateAlert partyId="party-1" products={products} />);

  expect(await screen.findByRole('alert')).toHaveTextContent('per il prodotto pagoPA.');
  expect(getDocumentStatus).toHaveBeenCalledExactlyOnceWith('party-1', ['prod-pagopa']);
  expect(hasPermission).toHaveBeenCalledWith('prod-io', Actions.ViewContract);
  expect(hasPermission).toHaveBeenCalledWith('prod-pagopa', Actions.ViewContract);
});

test('lists both pending products and preserves the banner without refetching on tab changes or rerenders', async () => {
  getDocumentStatus.mockResolvedValue({
    products: [
      { productId: 'prod-io', contractUpdateInProgress: true },
      { productId: 'prod-pagopa', contractUpdateInProgress: true },
    ],
  });
  const { rerender } = render(<ContractUpdateAlert partyId="party-1" products={products} />);

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'C’è una richiesta di modifica in corso per App IO e pagoPA.'
  );

  window.history.replaceState(null, '', '#prod-io');
  rerender(
    <ContractUpdateAlert partyId="party-1" products={products.map((item) => ({ ...item }))} />
  );
  expect(screen.getByRole('alert')).toHaveTextContent('App IO e pagoPA');
  expect(getDocumentStatus).toHaveBeenCalledTimes(1);
  window.history.replaceState(null, '', window.location.pathname);
});

test.each([
  {},
  { products: [] },
  { products: [{ productId: 'prod-io', contractUpdateInProgress: false }] },
  { products: [{ contractUpdateInProgress: true }] },
])('hides the banner when no eligible product has a pending update: %j', async (response) => {
  getDocumentStatus.mockResolvedValue(response);
  await act(async () => {
    render(<ContractUpdateAlert partyId="party-1" products={products} />);
  });

  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('hides stale status when the institution changes and ignores its late response', async () => {
  // eslint-disable-next-line functional/no-let
  let resolveFirst: (response: DocumentStatusResource) => void = () => {};
  // eslint-disable-next-line functional/no-let
  let resolveSecond: (response: DocumentStatusResource) => void = () => {};
  const firstResponse = new Promise<DocumentStatusResource>((resolve) => {
    resolveFirst = resolve;
  });
  const secondResponse = new Promise<DocumentStatusResource>((resolve) => {
    resolveSecond = resolve;
  });
  getDocumentStatus
    .mockResolvedValue({})
    .mockReturnValueOnce(firstResponse)
    .mockReturnValueOnce(secondResponse);

  const { rerender } = render(<ContractUpdateAlert partyId="party-1" products={products} />);
  rerender(<ContractUpdateAlert partyId="party-2" products={products} />);

  await act(async () =>
    resolveSecond({
      products: [{ productId: 'prod-pagopa', contractUpdateInProgress: true }],
    })
  );
  expect(screen.getByRole('alert')).toHaveTextContent('per il prodotto pagoPA.');

  await act(async () =>
    resolveFirst({
      products: [{ productId: 'prod-io', contractUpdateInProgress: true }],
    })
  );
  expect(screen.getByRole('alert')).toHaveTextContent('per il prodotto pagoPA.');
  expect(screen.getByRole('alert')).not.toHaveTextContent('App IO');

  rerender(<ContractUpdateAlert partyId="party-3" products={products} />);
  await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
});

test('refetches for changed eligible products and clears the banner when none remain', async () => {
  getDocumentStatus.mockResolvedValue({
    products: [{ productId: 'prod-io', contractUpdateInProgress: true }],
  });
  const { rerender } = render(<ContractUpdateAlert partyId="party-1" products={products} />);
  await screen.findByRole('alert');

  rerender(<ContractUpdateAlert partyId="party-1" products={[products[1]]} />);
  await waitFor(() => expect(getDocumentStatus).toHaveBeenCalledTimes(2));
  expect(getDocumentStatus).toHaveBeenLastCalledWith('party-1', ['prod-pagopa']);
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();

  rerender(<ContractUpdateAlert partyId="party-1" products={[]} />);
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(getDocumentStatus).toHaveBeenCalledTimes(2);
});

test('does not show a misleading banner or fail users management when the status request fails', async () => {
  const error = new Error('Status unavailable');
  getDocumentStatus.mockRejectedValue(error);
  await act(async () => {
    render(<ContractUpdateAlert partyId="party-1" products={products} />);
  });

  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(addError).toHaveBeenCalledExactlyOnceWith({
    id: 'FETCH_DOCUMENT_STATUS_ERROR-party-1',
    blocking: false,
    error,
    techDescription: 'Failed to fetch document status for institution party-1',
    toNotify: true,
  });
});

test('does not notify errors from a status request after leaving the institution', async () => {
  // eslint-disable-next-line functional/no-let
  let rejectStatus: (error: Error) => void = () => {};
  getDocumentStatus.mockReturnValue(
    new Promise((_, reject) => {
      rejectStatus = reject;
    })
  );
  const { unmount } = render(<ContractUpdateAlert partyId="party-1" products={products} />);
  unmount();

  await act(async () => rejectStatus(new Error('Status unavailable')));

  expect(addError).not.toHaveBeenCalled();
});
