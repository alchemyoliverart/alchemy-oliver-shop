// Phone layout is for touch phones only. On a computer, a narrow browser
// window shows the desktop layout scaled down to fit, not the phone layout.
export const PHONE_QUERY = '(max-width: 767px) and (pointer: coarse)';
// Width the desktop layout is designed for; narrower windows are scaled down.
export const DESIGN_WIDTH = 1200;

export function isPhone() {
  return typeof window !== 'undefined' && window.matchMedia(PHONE_QUERY).matches;
}

export function pageZoom() {
  if (typeof window === 'undefined' || isPhone()) return 1;
  return window.innerWidth < DESIGN_WIDTH ? window.innerWidth / DESIGN_WIDTH : 1;
}

export function applyPageZoom() {
  const z = pageZoom();
  const root = document.documentElement;
  root.style.zoom = z === 1 ? '' : String(z);
  root.style.setProperty('--page-zoom', String(z));
}
