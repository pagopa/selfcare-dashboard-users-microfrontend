import { resolvePathVariables } from '@pagopa/selfcare-common-frontend/lib/utils/routes-utils';
import { Navigate } from 'react-router';
import { Party } from '../../../model/Party';
import { DASHBOARD_USERS_ROUTES } from '../../../routes';

type Props = {
  party: Party;
};

function AddUsersRoleOnProduct({ party }: Readonly<Props>) {
  return (
    <Navigate
      to={resolvePathVariables(DASHBOARD_USERS_ROUTES.PARTY_USERS.subRoutes.ADD_PARTY_USER.path, {
        partyId: party.partyId,
      })}
      replace
    />
  );
}

export default AddUsersRoleOnProduct;
