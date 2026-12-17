import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_APP_STATE,
  parseAppUrlState,
  reconcileBirdUid,
  selectRegionState,
  serializeAppUrlState,
} from '../src/app/appUrlState.js';

test('URL state round-trips valid shareable values', () => {
  const parsed = parseAppUrlState(
    '?region=aysen&q=aguila&sort=name-desc&bird=76-buteo-albigula',
  );
  assert.deepEqual(parsed, {
    region: 'aysen', query: 'aguila', sort: 'name-desc', bird: '76-buteo-albigula',
  });
  assert.equal(
    serializeAppUrlState(parsed),
    '?region=aysen&q=aguila&sort=name-desc&bird=76-buteo-albigula',
  );
});

test('URL state ignores unsupported values safely', () => {
  assert.deepEqual(
    parseAppUrlState('?region=unknown&sort=rank&q=%20%20'),
    DEFAULT_APP_STATE,
  );
  assert.equal(reconcileBirdUid('missing', [{ uid: 'known' }]), null);
  assert.equal(reconcileBirdUid('known', [{ uid: 'known' }]), 'known');
});

test('serialization omits blank and default values in fixed key order', () => {
  assert.equal(serializeAppUrlState(DEFAULT_APP_STATE), '');
  assert.equal(
    serializeAppUrlState({ region: 'nuble', bird: null, query: '', sort: 'name-asc' }),
    '?region=nuble',
  );
  assert.equal(serializeAppUrlState(), '');
});

test('parsing trims text and treats blanks as absent', () => {
  assert.deepEqual(parseAppUrlState('?q=%20condor%20&bird=%20'), {
    region: null,
    query: 'condor',
    sort: 'name-asc',
    bird: null,
  });
});

test('selecting the current view without active filters keeps the same state', () => {
  const current = { ...DEFAULT_APP_STATE, region: 'aysen' };
  assert.equal(selectRegionState(current, 'aysen'), current);
  assert.equal(selectRegionState(DEFAULT_APP_STATE, null), DEFAULT_APP_STATE);
});

test('selecting a view clears its search and open bird but keeps the sort', () => {
  const current = { region: 'aysen', query: 'aguila', sort: 'name-desc', bird: '76-buteo-albigula' };
  assert.deepEqual(selectRegionState(current, 'aysen'), {
    region: 'aysen', query: '', sort: 'name-desc', bird: null,
  });
  assert.deepEqual(selectRegionState(current, null), {
    region: null, query: '', sort: 'name-desc', bird: null,
  });
});