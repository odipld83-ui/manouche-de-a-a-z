// Unique point d'ouverture des liens externes (priorité à Brave sur Android).
const BRAVE_PACKAGE = 'com.brave.browser';
const FALLBACK_DELAY_MS = 2000;

export const isAndroid = (userAgent) => /android/i.test(userAgent);

export function braveIntentUrl(url) {
  const { protocol, host, pathname, search } = new URL(url);
  return `intent://${host}${pathname}${search}#Intent;scheme=${protocol.slice(0, -1)};package=${BRAVE_PACKAGE};S.browser_fallback_url=${encodeURIComponent(url)};end`;
}

export function openExternal(url, win = window) {
  if (!isAndroid(win.navigator.userAgent)) {
    win.open(url, '_blank', 'noopener');
    return;
  }
  const doc = win.document;
  // Repli si l'intention n'a rien ouvert : la page est alors restée au premier plan.
  const timer = win.setTimeout(() => {
    cleanup();
    if (doc.visibilityState === 'visible') win.open(url, '_blank', 'noopener');
  }, FALLBACK_DELAY_MS);
  const cancel = () => {
    win.clearTimeout(timer);
    cleanup();
  };
  const cleanup = () => {
    win.removeEventListener('blur', cancel);
    win.removeEventListener('pagehide', cancel);
    doc.removeEventListener('visibilitychange', cancel);
  };
  win.addEventListener('blur', cancel);
  win.addEventListener('pagehide', cancel);
  doc.addEventListener('visibilitychange', cancel);
  win.location.href = braveIntentUrl(url);
}
