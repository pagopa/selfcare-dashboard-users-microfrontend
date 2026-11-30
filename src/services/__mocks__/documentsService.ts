import { DocumentStatusResource } from '../../api/generated/b4f-dashboard/DocumentStatusResource';

const mockedDocumentStatuses: Record<string, DocumentStatusResource> = {
  onboarded: {
    products: [
      { productId: 'prod-io', contractUpdateInProgress: true },
      { productId: 'prod-pn', contractUpdateInProgress: true },
    ],
  },
  '3': {
    products: [{ productId: 'prod-io', contractUpdateInProgress: true }],
  },
};

export const fetchDocumentStatus = (
  institutionId: string,
  productIds: Array<string>
): Promise<DocumentStatusResource> =>
  Promise.resolve({
    products: (mockedDocumentStatuses[institutionId]?.products ?? []).filter(
      (product) => product.productId && productIds.includes(product.productId)
    ),
  });
