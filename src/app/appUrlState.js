import { getRegionBySlug } from '../features/regions/regionCatalog.js';

export const DEFAULT_APP_STATE = Object.freeze({
  region: null,
  query: '',
  sort: 'name-asc',
  bird: null,
});

const SORT_VALUES = new Set(['name-asc', 'name-desc']);

export function parseAppUrlState(search = '') {
  const params = new URLSearchParams(search);
  const rawRegion = (params.get('region') ?? '').trim();
  const region = rawRegion && getRegionBySlug(rawRegion) ? rawRegion : null;
  const query = (params.get('q') ?? '').trim();
  const sortValue = params.get('sort');
  const sort = SORT_VALUES.has(sortValue) ? sortValue : DEFAULT_APP_STATE.sort;
  const bird = (params.get('bird') ?? '').trim() || null;
  return { region, query, sort, bird };
}

export function serializeAppUrlState(state = DEFAULT_APP_STATE) {
  const merged = { ...DEFAULT_APP_STATE, ...state };
  const params = new URLSearchParams();
  if (merged.region) params.set('region', merged.region);
  if (merged.query.trim()) params.set('q', merged.query.trim());
  if (merged.sort !== DEFAULT_APP_STATE.sort) params.set('sort', merged.sort);
  if (merged.bird) params.set('bird', merged.bird);
  const text = params.toString();
  return text ? `?${text}` : '';
}

export function selectRegionState(state, region) {
  if (state.region === region && !state.query && !state.bird) return state;
  return { ...state, region, bird: null, query: '' };
}

export function reconcileBirdUid(birdUid, visibleBirds) {
  return visibleBirds.some(({ uid }) => uid === birdUid) ? birdUid : null;
}