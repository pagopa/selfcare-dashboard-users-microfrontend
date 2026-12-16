import CheckIcon from '@mui/icons-material/Check';
import CopyAllIcon from '@mui/icons-material/CopyAll';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import { Alert, Button, Grid, Stack, Tab, Tabs, Typography } from '@mui/material';
import { ButtonNaked } from '@pagopa/mui-italia';
import { usePermissions } from '@pagopa/selfcare-common-frontend/lib';
import { useFocus } from '@pagopa/selfcare-common-frontend/lib/hooks/useFocus';
import { useUnloadEventOnExit } from '@pagopa/selfcare-common-frontend/lib/hooks/useUnloadEventInterceptor';
import { trackEvent } from '@pagopa/selfcare-common-frontend/lib/services/analyticsService';
import { Actions } from '@pagopa/selfcare-common-frontend/lib/utils/constants';
import { resolvePathVariables } from '@pagopa/selfcare-common-frontend/lib/utils/routes-utils';
import { isPagoPaUser } from '@pagopa/selfcare-common-frontend/lib/utils/storage';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { Party, PartyRole } from '../../../model/Party';
import { Product, ProductsMap } from '../../../model/Product';
import { ProductsRolesMap } from '../../../model/ProductRole';
import { DASHBOARD_USERS_ROUTES } from '../../../routes';
import { EVENTS } from '../../../utils/constants';
import { ENV } from '../../../utils/env';
import { getAppArea } from '../../../utils/utils';
import ContractUpdateAlert from '../components/ContractUpdateAlert';
import MobileFilter from '../components/MobileFilter';
import UserTableNoData from '../components/UserTableNoData';
import UsersProductSection from '../components/UsersProductSection';
import UsersTableFilters, {
  UsersTableFiltersConfig,
} from '../components/UsersTableActions/UsersTableFilters';

interface Props {
  party: Party;
  activeProducts: Array<Product>;
  productsMap: ProductsMap;
  productsRolesMap: ProductsRolesMap;
}

const emptyFilters: UsersTableFiltersConfig = {
  productIds: [],
  productRoles: [],
  partyRoles: [],
  states: [],
};

// eslint-disable-next-line complexity, sonarjs/cognitive-complexity
function UsersPage({ party, activeProducts, productsMap, productsRolesMap }: Readonly<Props>) {
  const selectedProductSection =
    window.location.hash !== ''
      ? window.location.hash.substring(1).replace(/[^a-zA-Z0-9-_]/g, '')
      : undefined;

  const { getAllProductsWithPermission, hasPermission } = usePermissions();
  const activeProductsWithReadPermission = activeProducts.filter(
    (p: Product) =>
      hasPermission(p.id, Actions.ListProductUsers) ||
      hasPermission(p.id, Actions.ListAllProductUsers)
  );

  const selectedProducts = activeProductsWithReadPermission.filter(
    (p: Product) => !selectedProductSection || p.id === selectedProductSection
  );

  const [filters, setFilters] = useState<UsersTableFiltersConfig>(emptyFilters);
  const [noData, setNoData] = useState(false);
  const [loading, setLoading] = useState(true);
  const [openDialogMobile, setOpenDialogMobile] = useState<boolean>(false);
  const [searchByName, setSearchByName] = useState<string>('');
  const [disableRemoveFiltersButton, setDisableRemoveFiltersButton] = useState<boolean>(true);
  const [copied, setCopied] = useState(false);
  const [selectedPartyRoles, setSelectedPartyRoles] = useState<Array<PartyRole>>([]);
  const [selectedStates, setSelectedStates] = useState<Array<string>>([]);

  const { t } = useTranslation();
  const history = useNavigate();
  const onExit = useUnloadEventOnExit();
  const isMobile = useIsMobile('md');

  const canSeeUsers =
    getAllProductsWithPermission(Actions.ListProductUsers).length > 0 ||
    getAllProductsWithPermission(Actions.ListAllProductUsers).length > 0;
  const canAddUser = getAllProductsWithPermission(Actions.CreateProductUsers).length > 0;

  const addUserUrl = resolvePathVariables(
    DASHBOARD_USERS_ROUTES.PARTY_USERS.subRoutes.ADD_PARTY_USER.path,
    { partyId: party.partyId }
  );

  const initProductFetchStatus = () =>
    Object.fromEntries(selectedProducts.map((p) => [[p.id], { loading: true, noData: false }]));
  const [productsFetchStatus, setProductsFetchStatus] =
    useState<Record<string, { loading: boolean; noData: boolean }>>(initProductFetchStatus);

  const titleRef = useRef<HTMLElement>(null);

  useFocus(titleRef, titleRef.current);

  useEffect(() => {
    setFilters(emptyFilters);
    // setSearchByName('');
    setProductsFetchStatus(initProductFetchStatus);
  }, [selectedProductSection]);

  useEffect(() => {
    if (!canSeeUsers) {
      void history(resolvePathVariables(ENV.ROUTES.OVERVIEW, { partyId: party.partyId }));
    }
  }, [party.partyId, canSeeUsers]);

  useEffect(() => {
    if (productsFetchStatus) {
      setLoading(!!Object.values(productsFetchStatus).find((p) => p.loading));
      setNoData(!Object.values(productsFetchStatus).find((p) => !p.noData));
    }
  }, [productsFetchStatus]);

  useEffect(
    () => trackEvent(EVENTS.USER_LIST, { party_id: party.partyId, from: getAppArea() }),
    [party]
  );

  const setSelectedProductSection = (productId?: string) =>
    // eslint-disable-next-line functional/immutable-data
    (window.location.hash = productId ?? '');

  const isPnpg = !!selectedProducts.find((p) => p.id === 'prod-pn-pg');
  const isPnpgTheOnlyProduct =
    !!selectedProducts.find((p) => p.id === 'prod-pn-pg') && selectedProducts.length === 1;

  const mappedProducts = (p: Product) => (
    <Grid key={p.id} item xs={12}>
      <UsersProductSection
        hideProductWhenLoading={true}
        party={party}
        product={p}
        selected={p.id === selectedProductSection}
        productsMap={productsMap}
        filters={filters}
        productsRolesMap={productsRolesMap}
        onFetchStatusUpdate={(loading, noData) => {
          setProductsFetchStatus((previousState) => ({
            ...previousState,
            [p.id]: { loading, noData },
          }));
        }}
        incrementalLoad={!selectedProductSection}
        isPnpgTheOnlyProduct={isPnpgTheOnlyProduct}
        searchByName={searchByName}
      />
    </Grid>
  );

  const productsSection = useMemo(
    () => selectedProducts.map(mappedProducts),
    [selectedProductSection, filters]
  );

  const moreThanOneActiveProduct = activeProductsWithReadPermission.length > 1;

  const dangerousKeys = ['__proto__', 'constructor', 'prototype'];

  const renderSubTitle = () => {
    if (isPnpg) {
      return t('usersPage.pnpg.subTitle', { businessName: party.description });
    }
    if (isPagoPaUser()) {
      return t('usersPage.backStage.subTitle');
    }
    return t('usersPage.generic.subTitle');
  };

  const handleCopy = () => {
    void navigator.clipboard.writeText(party.digitalAddress ?? '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ width: '100%' }}>
      <Grid container p={3} sx={{ backgroundColor: '#F5F5F5' }}>
        <Grid container item xs={12} sx={{ display: 'flex' }}>
          <Grid item xs={9} alignItems="flex-end">
            <Grid container>
              <Grid item xs={12} mb={2}>
                <Typography ref={titleRef} tabIndex={-1} variant="h4" sx={{ outline: 'none' }}>
                  {t('usersPage.title')}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="body1" sx={{ fontSize: '18px' }}>
                  {renderSubTitle()}
                </Typography>
              </Grid>
            </Grid>
          </Grid>
          {canAddUser && (
            <Grid
              item
              xs={12}
              md={3}
              flexDirection={isMobile ? 'row-reverse' : 'row'}
              mt={isMobile ? 3 : 5}
              display="flex"
              justifyContent="flex-end"
            >
              <Stack>
                <Button
                  variant="contained"
                  sx={{ height: '48px', width: '163px' }}
                  onClick={() =>
                    onExit(() =>
                      trackEvent(EVENTS.USER_ADD_START, undefined, () => {
                        void history(addUserUrl);
                      })
                    )
                  }
                  tabIndex={0}
                >
                  {t('usersTable.addButton')}
                </Button>
              </Stack>
            </Grid>
          )}
        </Grid>
        <ContractUpdateAlert partyId={party.partyId} products={activeProducts} />
        {isPagoPaUser() && (
          <Grid container item xs={12} mt={5}>
            <Alert
              severity="info"
              action={
                <ButtonNaked color="primary" onClick={handleCopy}>
                  {copied ? (
                    <CheckIcon color="success" />
                  ) : (
                    <CopyAllIcon sx={{ width: '20px', height: '20px' }} />
                  )}
                </ButtonNaked>
              }
              sx={{
                width: '100%',
                '& .MuiAlert-message': { flexGrow: 0 },
                '& .MuiAlert-action': {
                  marginLeft: '0px',
                  paddingLeft: '8px',
                },
              }}
            >
              <Trans
                i18nKey="usersPage.backStage.alertMessage"
                values={{ partyPec: party.digitalAddress }}
                components={[
                  // eslint-disable-next-line react/jsx-key
                  <Button
                    variant="text"
                    onClick={handleCopy}
                    sx={{
                      p: 0,
                      minWidth: 0,
                      verticalAlign: 'baseline',
                      textTransform: 'none',
                      textDecoration: 'underline',
                      fontSize: 'inherit',
                      '&:hover': {
                        textDecoration: 'underline',
                        backgroundColor: 'transparent',
                      },
                    }}
                  >
                    {party.digitalAddress}
                    {copied && <CheckIcon sx={{ fontSize: '1rem', ml: 0.5 }} color="success" />}
                  </Button>,
                ]}
              />
            </Alert>
          </Grid>
        )}
        <MobileFilter
          loading={loading}
          activeProducts={activeProductsWithReadPermission}
          filters={filters}
          openDialogMobile={openDialogMobile}
          productsRolesMap={productsRolesMap}
          selectedProductSection={selectedProductSection}
          setFilters={setFilters}
          setOpenDialogMobile={setOpenDialogMobile}
          searchByName={searchByName}
          setSearchByName={setSearchByName}
          disableRemoveFiltersButton={disableRemoveFiltersButton}
          setDisableRemoveFiltersButton={setDisableRemoveFiltersButton}
          selectedPartyRoles={selectedPartyRoles}
          setSelectedPartyRoles={setSelectedPartyRoles}
          selectedStates={selectedStates}
          setSelectedStates={setSelectedStates}
        />
        {isMobile ? (
          <Grid item mt={isMobile ? 3 : 0}>
            <ButtonNaked
              color="primary"
              onClick={() => setOpenDialogMobile(true)}
              startIcon={<FilterAltIcon />}
            >
              {t('usersTable.filterRole.addFilters')}
            </ButtonNaked>
          </Grid>
        ) : (
          <UsersTableFilters
            disableFilters={loading}
            loading={loading}
            products={activeProductsWithReadPermission}
            productsRolesMap={
              selectedProductSection && !dangerousKeys.includes(selectedProductSection)
                ? { [selectedProductSection]: productsRolesMap[selectedProductSection] }
                : productsRolesMap
            }
            filters={filters}
            onFiltersChange={setFilters}
            showSelcRoleGrouped={isPnpg ? false : !selectedProductSection}
            setOpenDialogMobile={setOpenDialogMobile}
            searchByName={searchByName}
            setSearchByName={setSearchByName}
            disableRemoveFiltersButton={disableRemoveFiltersButton}
            setDisableRemoveFiltersButton={setDisableRemoveFiltersButton}
            selectedPartyRoles={selectedPartyRoles}
            setSelectedPartyRoles={setSelectedPartyRoles}
            selectedStates={selectedStates}
            setSelectedStates={setSelectedStates}
          />
        )}
        {moreThanOneActiveProduct && (
          <Grid
            item
            xs={12}
            mt={isMobile ? 2 : 5}
            sx={{
              position: 'sticky',
              top: 0,
              zIndex: 100,
              backgroundColor: '#F5F5F5',
            }}
          >
            <Tabs
              variant="scrollable"
              scrollButtons="auto"
              value={selectedProductSection ?? 'all'}
              sx={{
                '& .MuiTab-root': {
                  minWidth: 0,
                  flex: '1 0 auto',
                  maxWidth: 'none',
                },
              }}
            >
              <Tab
                label={t('usersTable.tabAll')}
                value="all"
                onClick={() => {
                  setSelectedProductSection();
                }}
              />
              {activeProductsWithReadPermission.map((p) => (
                <Tab
                  key={p.id}
                  label={p.title}
                  value={p.id}
                  onClick={() => {
                    setSelectedProductSection(p.id);
                  }}
                />
              ))}
            </Tabs>
          </Grid>
        )}

        <Grid
          item
          xs={12}
          sx={{
            backgroundColor: '#EEEEEE',
            px: isPnpgTheOnlyProduct ? 0 : 3,
            pb: isPnpgTheOnlyProduct ? 0 : 3,
          }}
          mt={moreThanOneActiveProduct ? 0 : 5}
        >
          <Grid container direction="row" alignItems={'center'}>
            {productsSection}
            {!loading && noData && (
              <UserTableNoData
                removeFilters={() => {
                  setFilters(emptyFilters);
                  setSearchByName('');
                  setDisableRemoveFiltersButton(false);
                  setSelectedPartyRoles([]);
                  setSelectedStates([]);
                }}
              />
            )}
          </Grid>
        </Grid>
      </Grid>
    </div>
  );
}

export default UsersPage;
