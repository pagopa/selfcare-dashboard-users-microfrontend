import { useLayoutEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Router } from 'react-router';
import type { History, Update } from 'history';
import type { Store } from 'redux';
import {
  appStateActions,
  appStateSelectors,
} from '@pagopa/selfcare-common-frontend/lib/redux/slices/appStateSlice';

type Props = {
  history: History;
  children: ReactNode;
  store?: Store;
};

const HistoryRouter = ({ history, children, store }: Props) => {
  const [update, setUpdate] = useState<Update>({
    action: history.action,
    location: history.location,
  });

  useLayoutEffect(() => history.listen(setUpdate), [history]);

  const enabled = useSyncExternalStore(store?.subscribe ?? (() => () => undefined), () =>
    store ? appStateSelectors.selectUnloadEventConfiguration(store.getState()).enabled : false
  );

  useLayoutEffect(() => {
    if (!enabled || !store) {
      return;
    }
    const unblock = history.block(({ retry }) => {
      const exitAction = () => {
        unblock();
        retry();
      };
      if (appStateSelectors.selectUnloadEventConfiguration(store.getState()).enabled) {
        store.dispatch(appStateActions.openUnloadEventNotify(exitAction));
      } else {
        exitAction();
      }
    });
    return unblock;
  }, [enabled, history, store]);

  return (
    <Router location={update.location} navigationType={update.action} navigator={history}>
      {children}
    </Router>
  );
};

export default HistoryRouter;
