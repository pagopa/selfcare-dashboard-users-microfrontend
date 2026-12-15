import { announce } from '../announce';

test('announces the message in a single persistent status region after the delay', () => {
  vi.useFakeTimers();
  announce('Utente rimosso');
  announce('Utente rimosso');
  expect(document.querySelectorAll('[role="status"]#sr-announcer')).toHaveLength(1);
  expect(document.getElementById('sr-announcer')).toHaveTextContent('');
  vi.advanceTimersByTime(500);
  expect(document.getElementById('sr-announcer')).toHaveTextContent('Utente rimosso');
  vi.useRealTimers();
});
