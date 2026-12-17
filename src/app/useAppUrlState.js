import { useCallback, useEffect, useRef, useState } from 'react';
import { parseAppUrlState, selectRegionState, serializeAppUrlState } from './appUrlState.js';

export function useAppUrlState() {
  const [state, setState] = useState(() => parseAppUrlState(window.location.search));
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseAppUrlState(window.location.search);
      stateRef.current = parsed;
      setState(parsed);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const update = useCallback((updater, method) => {
    const previous = stateRef.current;
    const next = updater(previous);
    if (next === previous) return previous;
    stateRef.current = next;
    const query = serializeAppUrlState(next);
    const url = `${window.location.pathname}${query}${window.location.hash}`;
    if (method === 'push') {
      window.history.pushState(null, '', url);
    } else {
      window.history.replaceState(null, '', url);
    }
    setState(next);
    return next;
  }, []);

  const selectRegion = useCallback(
    (slug) => update((previous) => selectRegionState(previous, slug), 'push'),
    [update],
  );

  const clearRegion = useCallback(
    () => update((previous) => selectRegionState(previous, null), 'push'),
    [update],
  );

  const openBird = useCallback(
    (uid) => update((previous) => ({ ...previous, bird: uid }), 'push'),
    [update],
  );

  const closeBird = useCallback(
    () => update((previous) => ({ ...previous, bird: null }), 'push'),
    [update],
  );

  const setQuery = useCallback(
    (query) => update((previous) => ({ ...previous, query }), 'replace'),
    [update],
  );

const reconcileBird = useCallback(
    (uid) => update((previous) => ({ ...previous, bird: uid }), 'replace'),
    [update],
  );

  const setSort = useCallback(
    (sort) => update((previous) => ({ ...previous, sort }), 'replace'),
    [update],
  );

  return {
    state,
    selectRegion,
    setQuery,
    setSort,
    openBird,
    closeBird,
    reconcileBird,
    clearRegion,
  };
}