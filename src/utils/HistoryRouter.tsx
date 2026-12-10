import { useLayoutEffect, useState, type ReactNode } from 'react';
import { Router } from 'react-router';
import type { History, Update } from 'history';

type Props = {
  history: History;
  children: ReactNode;
};

const HistoryRouter = ({ history, children }: Props) => {
  const [update, setUpdate] = useState<Update>({
    action: history.action,
    location: history.location,
  });

  useLayoutEffect(() => history.listen(setUpdate), [history]);

  return (
    <Router location={update.location} navigationType={update.action} navigator={history}>
      {children}
    </Router>
  );
};

export default HistoryRouter;
