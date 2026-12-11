import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import '@pagopa/selfcare-common-frontend/index.css';
import { Navigate, Route, Routes } from 'react-router';
import { Provider } from 'react-redux';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { theme } from '@pagopa/mui-italia';
import { CONFIG } from '@pagopa/selfcare-common-frontend/lib/config/env';
import { resolvePathVariables } from '@pagopa/selfcare-common-frontend/lib/utils/routes-utils';
import { store } from '../../redux/store';
import { MOCK_USER } from '../../utils/constants';
import { ENV } from '../../utils/env';
import HistoryRouter from '../../utils/HistoryRouter';
import { history } from '../../utils/history';
import App from './App';
import '../../locale';

const onSuccessEncoded = encodeURIComponent(location.pathname + location.search);

// eslint-disable-next-line functional/immutable-data
CONFIG.MOCKS.MOCK_USER = MOCK_USER;
// eslint-disable-next-line functional/immutable-data
CONFIG.URL_FE.LOGIN = `${ENV.URL_FE.LOGIN}?onSuccess=` + onSuccessEncoded;
// eslint-disable-next-line functional/immutable-data
CONFIG.URL_FE.LOGOUT = ENV.URL_FE.LOGOUT;
// eslint-disable-next-line functional/immutable-data
CONFIG.URL_FE.ASSISTANCE = ENV.URL_FE.ASSISTANCE;

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <HistoryRouter history={history} store={store}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <Routes>
            <Route
              path={`${ENV.ROUTES.OVERVIEW}/*`}
              element={<App AppRouting={(window as any).AppRouting} store={store} />}
            />
            <Route
              path="*"
              element={
                <Navigate
                  to={resolvePathVariables(ENV.ROUTES.OVERVIEW, {
                    partyId: 'onboarded',
                  })}
                  replace
                />
              }
            />
          </Routes>
        </ThemeProvider>
      </HistoryRouter>
    </Provider>
  </React.StrictMode>
);
