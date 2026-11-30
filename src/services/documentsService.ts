import { DashboardApi } from '../api/DashboardApiClient';
import { DocumentStatusResource } from '../api/generated/b4f-dashboard/DocumentStatusResource';
import { fetchDocumentStatus as fetchDocumentStatusMocked } from './__mocks__/documentsService';

export const fetchDocumentStatus = (
  institutionId: string,
  productIds: Array<string>
): Promise<DocumentStatusResource> => {
  if (import.meta.env.VITE_API_MOCK_PARTY_USERS === 'true') {
    return fetchDocumentStatusMocked(institutionId, productIds);
  }
  return DashboardApi.getDocumentStatus(institutionId, productIds);
};
