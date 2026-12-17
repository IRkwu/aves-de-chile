import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BIRDS_URL,
  getBirdDetailUrl,
  normalizeBirdDetail,
} from '../src/features/birds/birdApi.js';

test('detail url prefers the canonical self link and falls back to a safe derived url', () => {
  const canonical = { uid: '76-buteo-albigula', _links: { self: 'https://aves.ninjas.cl/api/birds/76-buteo-albigula' } };
  const derived = { uid: '76 buteo albigula' };
  assert.equal(getBirdDetailUrl(canonical), 'https://aves.ninjas.cl/api/birds/76-buteo-albigula');
  assert.equal(getBirdDetailUrl(derived), `${BIRDS_URL}/76%20buteo%20albigula`);
});

test('normalizeBirdDetail keeps required names and treats empty optional objects as absent', () => {
  const detail = normalizeBirdDetail({
    uid: '46-lophonetta-specularioides',
    name: { spanish: 'Pato Juarjual', english: 'Flying Steamer Duck', latin: 'Lophonetta specularioides' },
    images: { main: 'https://example.test/main.jpg', thumb: 'https://example.test/thumb.jpg', gallery: [{ url: 'https://example.test/g1.jpg' }, { url: '' }] },
    species: 'Endémica',
    order: 'Anseriformes',
    habitat: 'Lagos andinos.',
    didyouknow: 'Dato curioso.',
    audio: {},
    map: { image: 'https://example.test/map.png', title: 'Distribución' },
    iucn: {},
  });
  assert.equal(detail.uid, '46-lophonetta-specularioides');
  assert.equal(detail.name.spanish, 'Pato Juarjual');
  assert.deepEqual(detail.images.gallery, [{ url: 'https://example.test/g1.jpg' }]);
  assert.equal(detail.audio, null);
  assert.deepEqual(detail.map, { image: 'https://example.test/map.png', title: 'Distribución' });
  assert.equal(detail.iucn, null);
});

test('normalizeBirdDetail keeps the full image, size and IUCN title', () => {
  const detail = normalizeBirdDetail({
    uid: '1-nothoprocta-perdicaria',
    name: { spanish: 'Perdiz chilena', english: 'Chilean Tinamou', latin: 'Nothoprocta perdicaria' },
    images: { full: 'https://example.test/full.jpg', main: 'https://example.test/main.jpg' },
    size: '29 cm.',
    iucn: { title: 'Menor riesgo (LC)', description: 'Descripción.' },
  });
  assert.equal(detail.images.full, 'https://example.test/full.jpg');
  assert.equal(detail.size, '29 cm.');
  assert.deepEqual(detail.iucn, { name: 'Menor riesgo (LC)', description: 'Descripción.' });
});

test('normalizeBirdList rejects payloads without the required structure', () => {
  assert.throws(() => normalizeBirdDetail({ name: { spanish: 'x' } }), /uid/);
});