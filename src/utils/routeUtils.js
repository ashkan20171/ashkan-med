/** Normalize a hash URL into the application route path. */
export function normalizeRoutePath(hash = '') {
  const raw = String(hash).replace(/^#/, '').split(/[?&]/, 1)[0];
  if (!raw || raw === '/') return '/';
  const withLeadingSlash = raw.startsWith('/') ? raw : `/${raw}`;
  const collapsed = withLeadingSlash.replace(/\/{2,}/g, '/');
  return collapsed.length > 1 ? collapsed.replace(/\/+$/, '') : '/';
}

