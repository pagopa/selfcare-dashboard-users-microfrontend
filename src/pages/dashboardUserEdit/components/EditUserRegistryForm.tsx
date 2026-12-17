import { Button, Grid, Stack, styled, TextField } from '@mui/material';
import { theme } from '@pagopa/mui-italia';
import { TitleBox } from '@pagopa/selfcare-common-frontend/lib';
import useErrorDispatcher from '@pagopa/selfcare-common-frontend/lib/hooks/useErrorDispatcher';
import useLoading from '@pagopa/selfcare-common-frontend/lib/hooks/useLoading';
import {
  useUnloadEventInterceptor,
  useUnloadEventOnExit,
} from '@pagopa/selfcare-common-frontend/lib/hooks/useUnloadEventInterceptor';
import useUserNotify from '@pagopa/selfcare-common-frontend/lib/hooks/useUserNotify';
import { trackEvent } from '@pagopa/selfcare-common-frontend/lib/services/analyticsService';
import { emailRegexp } from '@pagopa/selfcare-common-frontend/lib/utils/constants';
import { resolvePathVariables } from '@pagopa/selfcare-common-frontend/lib/utils/routes-utils';
import { storageUserOps } from '@pagopa/selfcare-common-frontend/lib/utils/storage';
import { isPecEmail } from '@pagopa/selfcare-common-frontend/lib/utils/utils';
import { verifyNameMatchWithTaxCode } from '@pagopa/selfcare-common-frontend/lib/utils/verifyNameMatchWithTaxCode';
import { verifySurnameMatchWithTaxCode } from '@pagopa/selfcare-common-frontend/lib/utils/verifySurnameMatchWithTaxCode';
import { EmailString } from '@pagopa/ts-commons/lib/strings';
import { useFormik } from 'formik';

import { uniqueId } from 'lodash';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { Party } from '../../../model/Party';
import { PartyUserOnEdit } from '../../../model/PartyUser';
import { DASHBOARD_USERS_ROUTES } from '../../../routes';
import { updatePartyUser } from '../../../services/usersService';
import { announce } from '../../../utils/announce';
import { EVENTS, LOADING_TASK_SAVE_PARTY_USER } from '../../../utils/constants';
import { isPnpgOrImprese, isValidPhone } from '../../../utils/utils';

const CustomTextField: any = styled(TextField)({
  '.MuiInputLabel-asterisk': {
    display: 'none',
  },
  '.MuiInput-root': {
    '&:after': {
      borderBottom: '2px solid text.primary',
      color: 'text.primary',
    },
  },
  '.MuiInputLabel-root.Mui-focused': {
    color: 'text.primary',
    fontWeight: 'fontWeightBold',
  },
  '.MuiInputLabel-root': {
    color: 'text.primary',
    fontSize: 'fontSize',
    fontWeight: 'fontWeightBold',
  },
  '.MuiInputLabel-root.Mui-disabled': {
    color: theme.palette.text.secondary,
    opacity: 1,
  },
  '.MuiOutlinedInput-input.Mui-disabled': {
    color: theme.palette.text.secondary,
    WebkitTextFillColor: theme.palette.text.secondary,
    opacity: 1,
  },
  '.MuiInputBase-root.Mui-disabled': {
    color: theme.palette.text.secondary,
  },
  input: {
    '&::placeholder': {
      fontStyle: 'italic',
      color: 'text.primary',
      opacity: '1',
      textTransform: 'none',
    },
  },
});

const requiredError = 'Required';

type Props = {
  party: Party;
  user: PartyUserOnEdit;
  goBack: () => void;
};

type TextTransform = 'uppercase' | 'lowercase';

const validateName = (name: string | undefined, taxCode: string | undefined, t: any) =>
  !name
    ? requiredError
    : taxCode && verifyNameMatchWithTaxCode(name, taxCode)
    ? t('userEdit.mismatchWithTaxCode.name')
    : undefined;

const validateSurname = (surname: string | undefined, taxCode: string | undefined, t: any) =>
  !surname
    ? requiredError
    : taxCode && verifySurnameMatchWithTaxCode(surname, taxCode)
    ? t('userEdit.mismatchWithTaxCode.surname')
    : undefined;

const validateEmail = (email: string | undefined, t: any) => {
  if (!email) {
    return requiredError;
  }
  if (!emailRegexp.test(email)) {
    return t('userEdit.editRegistryForm.errors.invalidEmail');
  }
  if (!isPnpgOrImprese() && isPecEmail(email)) {
    return t('userEdit.editRegistryForm.errors.invalidPecEmail');
  }
  return undefined;
};

const validateConfirmEmail = (
  email: string | undefined,
  confirmEmail: string | undefined,
  t: any
) =>
  !confirmEmail
    ? requiredError
    : email && confirmEmail.toLocaleLowerCase() !== email.toLocaleLowerCase()
    ? t('userEdit.editRegistryForm.errors.mismatchEmail')
    : undefined;

const validateMobilePhone = (mobilePhone: string | undefined, t: any) =>
  mobilePhone && !isValidPhone(mobilePhone)
    ? t('userEdit.editRegistryForm.errors.invalidMobilePhone')
    : undefined;

export default function EditUserRegistryForm({ party, user, goBack }: Readonly<Props>) {
  const { t } = useTranslation();
  const isMobile = useIsMobile('lg');
  const setLoadingSaveUser = useLoading(LOADING_TASK_SAVE_PARTY_USER);
  const addError = useErrorDispatcher();
  const addNotify = useUserNotify();
  const history = useNavigate();
  const location = useLocation();
  const mobilePhoneRef = useRef<HTMLInputElement>(null);
  const queryParams = new URLSearchParams(location.search);

  const { registerUnloadEvent, unregisterUnloadEvent } = useUnloadEventInterceptor();
  const onExit = useUnloadEventOnExit();
  const activeField = queryParams.get('activeField');
  const userId = storageUserOps.read()?.uid ?? '';
  const requestId = uniqueId();

  useEffect(() => {
    if (activeField === 'mobilePhone' && mobilePhoneRef.current) {
      mobilePhoneRef.current.focus();
    }
  }, [activeField]);

  const validate = (values: Partial<PartyUserOnEdit>) =>
    Object.fromEntries(
      Object.entries({
        name: validateName(values.name, values.taxCode, t),
        surname: validateSurname(values.surname, values.taxCode, t),
        email: validateEmail(values.email, t),
        confirmEmail: validateConfirmEmail(values.email, values.confirmEmail, t),
        mobilePhone: validateMobilePhone(values.mobilePhone, t),
      }).filter(([_key, value]) => value)
    );

  const formik = useFormik<PartyUserOnEdit>({
    initialValues: { ...user, confirmEmail: user.email },
    validate,
    validateOnMount: true,
    onSubmit: (values) => {
      setLoadingSaveUser(true);
      updatePartyUser(party, {
        ...values,
        taxCode: values.taxCode.toUpperCase(),
        email: values.email.toLowerCase() as EmailString,
        mobilePhone: values.mobilePhone ? values.mobilePhone : undefined,
      })
        .then(() => {
          unregisterUnloadEvent();
          trackEvent(EVENTS.USER_UPDATE, {
            party_id: party.partyId,
          });
          if (values.mobilePhone && values.mobilePhone.length > 0) {
            trackEvent(EVENTS.DASHBOARD_ADD_TEL, {
              request_id: requestId,
              party_id: party.partyId,
            });
          }
          addNotify({
            component: 'Toast',
            id: 'EDIT_PARTY_USER',
            title: t('userEdit.editRegistryForm.editUserSuccess'),
            message: '',
          });
          goBack();
        })
        .catch((reason) =>
          addError({
            id: 'EDIT_PARTY_USER_ERROR',
            blocking: false,
            error: reason,
            techDescription: `An error occurred while editing party user ${user.id} of institution ${party.partyId}`,
            toNotify: true,
            displayableTitle: t('userEdit.editRegistryForm.editUserError'),
            displayableDescription: '',
            component: 'Toast',
          })
        )
        .finally(() => setLoadingSaveUser(false));
    },
  });

  useEffect(() => {
    if (formik.dirty) {
      registerUnloadEvent();
    } else {
      unregisterUnloadEvent();
    }
  }, [formik.dirty]);

  const baseTextFieldProps = (
    field: keyof PartyUserOnEdit,
    label: string,
    placeholder: string,
    required: boolean = true,
    textTransform?: TextTransform,
    hint?: string
  ) => {
    const isError = !!formik.errors[field] && formik.errors[field] !== requiredError;

    return {
      id: field,
      type: 'text',
      value: formik.values[field],
      label,
      placeholder,
      error: isError,
      helperText: isError ? formik.errors[field] : hint,
      required,
      variant: 'outlined' as const,
      onChange: formik.handleChange,
      sx: { width: '100%' },
      InputProps: {
        style: {
          fontSize: 'fontSize',
          fontWeight: 'fontWeightMedium',
          lineHeight: '24px',
          color: 'text.primary',
          textAlign: 'start' as const,
        },
      },
      inputProps: {
        style: {
          textTransform,
        },
      },
    };
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid
        container
        direction="column"
        sx={{
          backgroundColor: 'background.paper',
          paddingTop: 3,
          paddingLeft: 3,
          paddingRight: 3,
        }}
      >
        <TitleBox
          variantTitle="h6"
          variantSubTitle="body1"
          title={t('userEdit.editRegistryForm.userData')}
          subTitle={t('userEdit.editRegistryForm.subTitle')}
          mbTitle={2}
          mbSubTitle={3}
        />
        <Grid item xs={12} mb={3} sx={{ height: '75px' }}>
          <CustomTextField
            size="small"
            {...baseTextFieldProps(
              'taxCode',
              t('userEdit.editRegistryForm.fiscalCode.label'),
              '',
              true,
              'uppercase'
            )}
            disabled={true}
          />
        </Grid>
        <Grid
          item
          container
          spacing={2}
          mb={isMobile ? 3 : 1}
          sx={{
            [theme.breakpoints.down('lg')]: {
              flexDirection: 'column',
            },
          }}
        >
          <Grid item xs={12} lg={6} sx={{ height: '75px' }}>
            <CustomTextField
              size="small"
              {...baseTextFieldProps('name', t('userEdit.editRegistryForm.name.label'), '')}
              disabled={formik.values.certifiedName}
            />
          </Grid>
          <Grid
            item
            xs={12}
            lg={6}
            sx={{
              height: '75px',
              [theme.breakpoints.down('lg')]: {
                marginTop: 1,
              },
            }}
          >
            <CustomTextField
              size="small"
              {...baseTextFieldProps('surname', t('userEdit.editRegistryForm.surname.label'), '')}
              disabled={formik.values.certifiedSurname}
            />
          </Grid>
        </Grid>
        <Grid item xs={12} mb={3} sx={{ height: '75px' }}>
          <CustomTextField
            size="small"
            {...baseTextFieldProps(
              'email',
              t('userEdit.editRegistryForm.institutionalEmail.label'),
              '',
              true,
              'lowercase',
              isPnpgOrImprese() ? undefined : t('userEdit.addForm.errors.pecEmailHelperText')
            )}
          />
        </Grid>
        <Grid item xs={12} mb={3} sx={{ height: '75px' }}>
          <CustomTextField
            size="small"
            {...baseTextFieldProps(
              'confirmEmail',
              t('userEdit.editRegistryForm.confirmInstitutionalEmail.label'),
              '',
              true,
              'lowercase'
            )}
          />
        </Grid>
        {user.id === userId && (
          <Grid item xs={12} mb={3} sx={{ height: '75px' }}>
            <CustomTextField
              size="small"
              inputRef={mobilePhoneRef}
              {...baseTextFieldProps(
                'mobilePhone',
                t('userEdit.editRegistryForm.mobilePhone.label'),
                '',
                false,
                'lowercase',
                t('userEdit.editRegistryForm.mobilePhone.description')
              )}
            />
          </Grid>
        )}
      </Grid>

      <Stack direction="row" justifyContent="space-between" mt={5}>
        <Stack display="flex" justifyContent="flex-start">
          <Button
            color="primary"
            variant="outlined"
            onClick={() => {
              announce(t('accessibility.loading'));
              onExit(() =>
                history(resolvePathVariables(
                    DASHBOARD_USERS_ROUTES.PARTY_USERS.subRoutes.PARTY_USER_DETAIL.path,
                    {
                      partyId: party.partyId,
                      userId: user.id,
                    }
                  ))
              );
            }}
          >
            {t('userEdit.editRegistryForm.backButton')}
          </Button>
        </Stack>
        <Stack display="flex" justifyContent="flex-end">
          <Button disabled={!formik.isValid} color="primary" variant="contained" type="submit">
            {t('userEdit.editRegistryForm.confirmButton')}
          </Button>
        </Stack>
      </Stack>
    </form>
  );
}
