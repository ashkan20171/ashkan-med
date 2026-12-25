import { useCallback, useEffect, useState } from 'react';

import { normalizeRoutePath } from '../utils/routeUtils.js';

export function readRoute() {
  return normalizeRoutePath(window.location.hash);
}

export function useHashRoute() {
  const [path, setPath] = useState(readRoute);
  useEffect(() => {
    const onChange = () => setPath(readRoute());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  const navigate = useCallback((to) => {
    const target = normalizeRoutePath(to);
    if (readRoute() === target) return;
    window.location.hash = target;
  }, []);
  return { path, navigate };
}
