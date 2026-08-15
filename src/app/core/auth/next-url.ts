export function safeNextUrl(routerUrl: string, fallback = '/'): string {
  const query = routerUrl.split('?')[1] ?? '';
  const next = new URLSearchParams(query).get('next');
  return next !== null && isSameSitePath(next) ? next : fallback;
}

function isSameSitePath(value: string): boolean {
  if (!value.startsWith('/')) return false;

  if (value.startsWith('//') || value.startsWith('/\\')) return false;
  return !hasControlChars(value);
}

function hasControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return true;
  }
  return false;
}
