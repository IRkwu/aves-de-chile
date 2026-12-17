import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FEATURED_EVERY,
  computeJustifiedRows,
  getRowSettings,
} from '../src/features/birds/justifiedRows.js';

const options = { containerWidth: 600, gap: 10, baseHeight: 200, featuredScale: 1.6 };
const rowWidth = (row, gap) => row.items.reduce((sum, item) => sum + item.width, 0) + gap * (row.items.length - 1);

test('full rows fill the container and every item keeps its ratio', () => {
  const items = [1, 1.5, 0.75, 1].map((ratio) => ({ ratio, featured: false }));
  const rows = computeJustifiedRows(items, options);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0].items.map(({ index }) => index), [0, 1, 2]);
  assert.equal(rows[0].complete, true);
  assert.ok(Math.abs(rowWidth(rows[0], 10) - 600) < 0.001);
  for (const item of rows[0].items) {
    assert.ok(Math.abs(item.width / rows[0].height - items[item.index].ratio) < 0.001);
  }
  assert.equal(rows[1].height, 200);
  assert.equal(rows[1].complete, false);
  assert.deepEqual(rows[1].items, [{ index: 3, width: 200 }]);
});

test('a row with a featured item is taller than the base height', () => {
  const items = [{ ratio: 1, featured: true }, { ratio: 1, featured: false }, { ratio: 1, featured: false }];
  const rows = computeJustifiedRows(items, options);
  assert.equal(rows[0].height, 295);
  assert.equal(rows[0].complete, true);
  assert.equal(rows[1].height, 200);
  assert.deepEqual(computeJustifiedRows([], options), []);
  assert.deepEqual(computeJustifiedRows(items, { ...options, containerWidth: 0 }), []);
});

test('row settings follow the list width', () => {
  assert.equal(FEATURED_EVERY, 11);
  assert.deepEqual(getRowSettings(343), { gap: 10, baseHeight: 180, featuredScale: 1.6 });
  assert.deepEqual(getRowSettings(714), { gap: 16, baseHeight: 190, featuredScale: 1.6 });
  assert.deepEqual(getRowSettings(1020), { gap: 16, baseHeight: 230, featuredScale: 1.6 });
});
