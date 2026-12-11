type UserRouteParams = {
  partyId?: string;
  userId?: string;
  productId?: string;
};

export const requireUserRouteParams = (params: UserRouteParams, routeName: string) => {
  const { partyId, userId } = params;
  if (!partyId || !userId) {
    throw new Error(`Using ${routeName} under a path without partyId or userId`);
  }
  return { ...params, partyId, userId };
};
