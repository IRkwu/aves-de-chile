import { AppRequestError, createHttpClient } from '../../shared/lib/httpClient.js';

export const BIRDS_URL = 'https://aves.ninjas.cl/api/birds';

const client = createHttpClient();

export const getBirdDetailUrl = (bird) =>
  bird?._links?.self ?? `${BIRDS_URL}/${encodeURIComponent(bird.uid)}`;

const invalidData = (message) => new AppRequestError('invalid-data', message, { retryable: false });

const requireText = (value, field, uid) => {
  if (typeof value !== 'string' || !value.trim()) {
    throw invalidData(`Missing required field "${field}"${uid ? ` for "${uid}"` : ''}.`);
  }
  return value;
};

const normalizeName = (rawName, uid) => ({
  spanish: requireText(rawName?.spanish, 'name.spanish', uid),
  english: requireText(rawName?.english, 'name.english', uid),
  latin: requireText(rawName?.latin, 'name.latin', uid),
});

function normalizeBirdSummary(raw) {
  const uid = requireText(raw?.uid, 'uid');
  return {
    uid,
    name: normalizeName(raw?.name, uid),
    images: raw?.images ?? null,
    _links: raw?._links ?? null,
  };
}

export function normalizeBirdList(payload) {
  if (!Array.isArray(payload)) {
    throw invalidData('The bird list payload is not an array.');
  }
  return payload.map((row) => normalizeBirdSummary(row));
}

const optionalText = (value) => (typeof value === 'string' && value.trim() ? value : null);

const normalizeAudio = (rawAudio) => {
  if (!rawAudio || typeof rawAudio !== 'object') return null;
  const file = optionalText(rawAudio.file);
  if (!file) return null;
  return { file, author: optionalText(rawAudio.author) };
};

const normalizeMap = (rawMap) => {
  if (!rawMap || typeof rawMap !== 'object') return null;
  const image = optionalText(rawMap.image);
  return image ? { image, title: optionalText(rawMap.title) } : null;
};

const normalizeIucn = (rawIucn) => {
  if (!rawIucn || typeof rawIucn !== 'object' || Object.keys(rawIucn).length === 0) return null;
  return {
    name: optionalText(rawIucn.title) ?? optionalText(rawIucn.name),
    description: optionalText(rawIucn.description),
  };
};
const normalizeGallery = (rawImages) => {
  if (!Array.isArray(rawImages?.gallery)) return [];
  return rawImages.gallery
    .map((item) => ({ url: typeof item === 'string' ? item : item?.url }))
    .filter((item) => typeof item.url === 'string' && item.url.trim());
};

export function normalizeBirdDetail(raw) {
  const uid = requireText(raw?.uid, 'uid');
  return {
    uid,
    name: normalizeName(raw?.name, uid),
    images: {
      full: optionalText(raw?.images?.full),
      thumb: optionalText(raw?.images?.thumb),
      main: optionalText(raw?.images?.main),
      gallery: normalizeGallery(raw?.images),
    },
    species: optionalText(raw?.species),
    order: optionalText(raw?.order),
    size: optionalText(raw?.size),
    habitat: optionalText(raw?.habitat),
    didyouknow: optionalText(raw?.didyouknow),
    audio: normalizeAudio(raw?.audio),
    map: normalizeMap(raw?.map),
    iucn: normalizeIucn(raw?.iucn),
    _links: raw?._links ?? null,
  };
}

const isFixtureMode = import.meta.env?.MODE === 'fixture';
let fixtureModulePromise = null;

const loadFixtureModule = () => {
  if (!fixtureModulePromise) {
    fixtureModulePromise = import('./fixtures/birdFixtures.js');
  }
  return fixtureModulePromise;
};

export async function listBirds({ signal } = {}) {
  if (isFixtureMode) {
    const { fixtureBirds } = await loadFixtureModule();
    return fixtureBirds;
  }
  return client.getJson(BIRDS_URL, { signal }).then(normalizeBirdList);
}

export async function getBirdDetail(bird, { signal } = {}) {
  if (!bird?.uid) {
    throw invalidData('A selected bird with a valid uid is required.');
  }
  if (isFixtureMode) {
    const { fixtureBirdDetails } = await loadFixtureModule();
    const detail = fixtureBirdDetails.get(bird.uid);
    if (!detail) throw invalidData(`No fixture detail exists for "${bird.uid}".`);
    return detail;
  }
  return client.getJson(getBirdDetailUrl(bird), { signal }).then(normalizeBirdDetail);
}