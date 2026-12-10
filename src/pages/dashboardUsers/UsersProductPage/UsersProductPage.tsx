import { resolvePathVariables } from '@pagopa/selfcare-common-frontend/lib/utils/routes-utils';
import { Navigate } from 'react-router';
import { Party } from '../../../model/Party';
import { Product } from '../../../model/Product';
import { DASHBOARD_USERS_ROUTES } from '../../../routes';

type Props = {
  selectedProduct: Product;
  party: Party;
};

function UsersProductPage({ selectedProduct, party }: Readonly<Props>) {
  return (
    <Navigate
      to={resolvePathVariables(DASHBOARD_USERS_ROUTES.PARTY_USERS.subRoutes.MAIN.path, {
        partyId: party.partyId,
      }).concat(`#${selectedProduct.id}`)}
      replace
    />
  );
}

export default UsersProductPage;
