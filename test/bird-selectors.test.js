import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterAndSortBirds,
  getVisibleBirdBatch,
  normalizeSearchText,
} from '../src/features/birds/birdSelectors.js';

const birds = [
  { uid: '2', name: { spanish: 'Ñandú', english: 'Rhea', latin: 'Rhea pennata' } },
  { uid: '1', name: { spanish: 'Águila', english: 'Eagle', latin: 'Geranoaetus' } },
];

test('search is accent-insensitive and sorting uses es-CL names', () => {
  assert.deepEqual(filterAndSortBirds(birds, { query: 'aguila', sort: 'name-asc' }).map(({ uid }) => uid), ['1']);
  assert.deepEqual(filterAndSortBirds(birds, { query: '', sort: 'name-desc' }).map(({ uid }) => uid), ['2', '1']);
});

test('search matches english and latin names too', () => {
  assert.deepEqual(filterAndSortBirds(birds, { query: 'RHEA' }).map(({ uid }) => uid), ['2']);
  assert.deepEqual(filterAndSortBirds(birds, { query: 'pennata' }).map(({ uid }) => uid), ['2']);
});

test('sorting never mutates the source array', () => {
  const copy = [...birds];
  filterAndSortBirds(birds, { sort: 'name-desc' });
  assert.deepEqual(birds, copy);
});

test('visible batches expose remaining count', () => {
  const collection = Array.from({ length: 30 }, (_, index) => ({ uid: String(index) }));
  assert.deepEqual(getVisibleBirdBatch(collection, 24), {
    visible: collection.slice(0, 24),
    remaining: 6,
  });
  assert.deepEqual(getVisibleBirdBatch(collection.slice(0, 3), 24).remaining, 0);
});

test('normalizeSearchText strips diacritics, case, and edges', () => {
  assert.equal(normalizeSearchText('  ÁGUILA Ñandú '), 'aguila nandu');
  assert.equal(normalizeSearchText(), '');
});