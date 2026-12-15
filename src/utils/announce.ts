/* eslint-disable functional/immutable-data */
const REGION_ID = 'sr-announcer';

const createRegion = () => {
  const region = document.createElement('div');
  region.id = REGION_ID;
  region.setAttribute('role', 'status');
  region.setAttribute('aria-live', 'polite');
  Object.assign(region.style, {
    position: 'absolute',
    width: '1px',
    height: '1px',
    overflow: 'hidden',
    clip: 'rect(0,0,0,0)',
  });
  document.body.appendChild(region);
  return region;
};

// Persistent live region: the toast is mounted together with the route change and focus move,
// so screen readers miss it. The delay lets the new page settle before the text is announced.
export const announce = (message: string, delayMs = 500) => {
  const region = document.getElementById(REGION_ID) ?? createRegion();
  region.textContent = '';
  setTimeout(() => {
    region.textContent = message;
  }, delayMs);
};
