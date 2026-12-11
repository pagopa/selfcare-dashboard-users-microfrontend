import { act, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryHistory } from 'history';
import { Link } from 'react-router';
import {
  appStateActions,
  appStateSelectors,
} from '@pagopa/selfcare-common-frontend/lib/redux/slices/appStateSlice';
import { createStore } from '../../redux/store';
import HistoryRouter from '../HistoryRouter';

test.each(['link', 'back', 'forward', 'replace'])(
  'blocks %s while dirty and supports cancel and confirm',
  (navigation) => {
    const store = createStore();
    const history = createMemoryHistory({
      initialEntries: ['/before', '/edit', '/after'],
      initialIndex: 1,
    });
    render(
      <HistoryRouter history={history} store={store}>
        <Link to="/after">Leave</Link>
      </HistoryRouter>
    );
    const navigate = () => {
      if (navigation === 'link') {
        fireEvent.click(screen.getByText('Leave'));
      } else if (navigation === 'replace') {
        act(() => history.replace('/after'));
      } else {
        act(() => history.go(navigation === 'back' ? -1 : 1));
      }
    };
    act(() => store.dispatch(appStateActions.enableUnloadEventInterceptor({})));
    navigate();
    expect(history.location.pathname).toBe('/edit');
    expect(appStateSelectors.selectUnloadEventConfiguration(store.getState()).open).toBe(true);
    act(() => store.dispatch(appStateActions.closeUnloadEventNotify()));
    expect(history.location.pathname).toBe('/edit');

    navigate();
    const { exitAction } = appStateSelectors.selectUnloadEventConfiguration(store.getState());
    act(() => {
      store.dispatch(appStateActions.disableUnloadEventInterceptor());
      exitAction!();
    });
    expect(history.location.pathname).toBe(navigation === 'back' ? '/before' : '/after');
    act(() => history.push('/clean'));
    expect(history.location.pathname).toBe('/clean');
  }
);
