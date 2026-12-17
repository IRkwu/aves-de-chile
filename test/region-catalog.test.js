import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_CHILE,
  ALL_CHILE_SLICE_SLUGS,
  REGIONS,
  getRegionByName,
  getRegionBySlug,
  getRegionImage,
  getRegionLatitudeLabel,
} from '../src/features/regions/regionCatalog.js';
import {
  filterBirdsByRegion,
  getRegionBirdCount,
  getRegionsForBird,
  getRegionsForBirdNorthToSouth,
  getTotalBirdCount,
  selectBirdsForRegion,
} from '../src/features/regions/regionMembership.js';

test('region catalog exposes 16 unique complete regions', () => {
  assert.equal(REGIONS.length, 16);
  assert.equal(new Set(REGIONS.map(({ slug }) => slug)).size, 16);
  for (const region of REGIONS) {
    assert.equal(getRegionBySlug(region.slug), region);
    assert.equal(getRegionByName(region.name), region);
    assert.equal(getRegionImage(region.slug), `/regiones/${region.slug}.webp`);
    assert.match(region.backgroundPosition, /^\d+% \d+%$/);
    assert.equal(region.center.length, 2);
    assert.equal(typeof region.center[0], 'number');
    assert.equal(typeof region.center[1], 'number');
  }
});

test('unknown lookups return null safely', () => {
  assert.equal(getRegionBySlug('unknown'), null);
  assert.equal(getRegionByName('Desconocida'), null);
  assert.equal(getRegionImage('unknown'), null);
});

test('regional membership is unique and filters list birds', () => {
  const aysen = 'Región de Aysén del Gral.Ibañez del Campo';
  assert.equal(
    getRegionsForBird('52-anas-versicolor').filter((name) => name === aysen).length,
    1,
  );
  assert.deepEqual(
    filterBirdsByRegion([{ uid: '52-anas-versicolor' }, { uid: 'unknown' }], aysen),
    [{ uid: '52-anas-versicolor' }],
  );
  assert.deepEqual(filterBirdsByRegion([{ uid: '1' }], ''), []);
});

test('every region declares a short name and a geographic zone', () => {
  const zones = new Set(['norte-grande', 'norte-chico', 'centro', 'sur', 'austral']);
  for (const region of REGIONS) {
    assert.equal(typeof region.shortName, 'string');
    assert.ok(region.shortName.length > 0);
    assert.ok(zones.has(region.zone), region.slug);
  }
  assert.equal(getRegionBySlug('valparaiso').shortName, 'Valparaíso');
  assert.equal(getRegionBySlug('valparaiso').zone, 'centro');
  assert.equal(getRegionBySlug('magallanes').zone, 'austral');
});

test('all-Chile view and latitude labels are stable', () => {
  assert.deepEqual(ALL_CHILE, { name: 'Todo Chile', shortName: 'Chile', zone: 'chile' });
  assert.deepEqual(ALL_CHILE_SLICE_SLUGS, ['antofagasta', 'coquimbo', 'valparaiso', 'araucania', 'magallanes']);
  for (const slug of ALL_CHILE_SLICE_SLUGS) assert.ok(getRegionBySlug(slug));
  assert.equal(getRegionLatitudeLabel(getRegionBySlug('valparaiso')), '33°S');
  assert.equal(getRegionLatitudeLabel(getRegionBySlug('magallanes')), '52°S');
});

test('region counts and the all-Chile selection use local membership', () => {
  const birds = [{ uid: '52-anas-versicolor' }, { uid: 'unknown' }];
  assert.equal(getTotalBirdCount(), 216);
  assert.equal(getRegionBirdCount('Región de Valparaíso'), 178);
  assert.equal(getRegionBirdCount('Región de Aysén del Gral.Ibañez del Campo'), 148);
  assert.equal(getRegionBirdCount('Desconocida'), 0);
  assert.equal(selectBirdsForRegion(birds, null), birds);
  assert.deepEqual(
    selectBirdsForRegion(birds, 'Región de Aysén del Gral.Ibañez del Campo'),
    [{ uid: '52-anas-versicolor' }],
  );
});

test('bird regions come from local membership ordered north to south', () => {
  const cachudito = getRegionsForBirdNorthToSouth('180-anairetes-parulus');
  assert.equal(cachudito.length, 14);
  assert.equal(cachudito[0].slug, 'antofagasta');
  assert.equal(cachudito.at(-1).slug, 'magallanes');
  const order = REGIONS.map(({ slug }) => slug);
  assert.deepEqual(
    cachudito.map(({ slug }) => slug),
    order.filter((slug) => cachudito.some((region) => region.slug === slug)),
  );
  assert.deepEqual(getRegionsForBirdNorthToSouth('146-sephanoides-fernandensis').map(({ slug }) => slug), ['valparaiso']);
  assert.deepEqual(getRegionsForBirdNorthToSouth('unknown'), []);
});
