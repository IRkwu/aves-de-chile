import test from 'node:test';
import assert from 'node:assert/strict';
import { formatAudioTime } from '../src/features/birds/audioTime.js';

test('formatAudioTime shows minutes and zero-padded seconds', () => {
  assert.equal(formatAudioTime(0), '0:00');
  assert.equal(formatAudioTime(13.8), '0:13');
  assert.equal(formatAudioTime(75), '1:15');
  assert.equal(formatAudioTime(600), '10:00');
});

test('formatAudioTime hides unknown durations', () => {
  assert.equal(formatAudioTime(Number.NaN), '–:––');
  assert.equal(formatAudioTime(Number.POSITIVE_INFINITY), '–:––');
  assert.equal(formatAudioTime(-1), '–:––');
  assert.equal(formatAudioTime(undefined), '–:––');
});
