import { Grid } from '@mui/material';
import { MIAlert } from '@pagopa/mui-italia';
import { usePermissions } from '@pagopa/selfcare-common-frontend/lib';
import useErrorDispatcher from '@pagopa/selfcare-common-frontend/lib/hooks/useErrorDispatcher';
import { Actions } from '@pagopa/selfcare-common-frontend/lib/utils/constants';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Product } from '../../../model/Product';
import { fetchDocumentStatus } from '../../../services/documentsService';

type Props = {
  partyId: string;
  products: Array<Product>;
};

export default function ContractUpdateAlert({ partyId, products }: Readonly<Props>) {
  const { t } = useTranslation();
  const addError = useErrorDispatcher();
  const { hasPermission } = usePermissions();
  const productIds = products
    .filter(
      (product) => product.contractEnabled && hasPermission(product.id, Actions.ViewContract)
    )
    .map((product) => product.id)
    .sort()
    .join(',');

  const [status, setStatus] = useState<{
    partyId: string;
    productIds: string;
    pendingProductIds: Array<string>;
  }>();

  useEffect(() => {
    if (!productIds) {
      return;
    }

    const controller = new AbortController();
    void fetchDocumentStatus(partyId, productIds.split(','))
      .then((response) => {
        if (!controller.signal.aborted) {
          setStatus({
            partyId,
            productIds,
            pendingProductIds: (response.products ?? []).flatMap((product) =>
              product.contractUpdateInProgress && product.productId ? [product.productId] : []
            ),
          });
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          addError({
            id: `FETCH_DOCUMENT_STATUS_ERROR-${partyId}`,
            blocking: false,
            error,
            techDescription: `Failed to fetch document status for institution ${partyId}`,
            toNotify: true,
          });
        }
      });

    return () => controller.abort();
  }, [partyId, productIds]);

  const pendingProducts =
    status?.partyId === partyId && status.productIds === productIds
      ? products.filter(
          (product) =>
            product.contractEnabled &&
            hasPermission(product.id, Actions.ViewContract) &&
            status.pendingProductIds.includes(product.id)
        )
      : [];

  if (pendingProducts.length === 0) {
    return null;
  }

  return (
    <Grid item xs={12} mt={5}>
      <MIAlert severity="info">
        {t(
          pendingProducts.length === 1
            ? 'usersPage.contractUpdate.single'
            : 'usersPage.contractUpdate.multiple',
          {
            products: pendingProducts
              .map((product) => product.title)
              .join(t('usersPage.contractUpdate.productSeparator')),
          }
        )}
      </MIAlert>
    </Grid>
  );
}
