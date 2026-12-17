import test from 'node:test';
import assert from 'node:assert/strict';
import { AppRequestError, createHttpClient } from '../src/shared/lib/httpClient.js';

const jsonResponse = (body, init = {}) =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'content-type': 'application/json' },
    ...init,
  });

test('client deduplicates and caches successful JSON', async () => {
  let calls = 0;
  const fetchImpl = async () => {
    calls += 1;
    return jsonResponse({ ok: true });
  };
  const client = createHttpClient({ fetchImpl, retries: 0 });
  const [first, second] = await Promise.all([
    client.getJson('https://example.test/birds'),
    client.getJson('https://example.test/birds'),
  ]);
  assert.deepEqual(first, { ok: true });
  assert.deepEqual(second, first);
  assert.equal(calls, 1);
  await client.getJson('https://example.test/birds');
  assert.equal(calls, 1);
});

test('failures are not cached and later calls retry the transport', async () => {
  let calls = 0;
  const fetchImpl = async () => {
    calls += 1;
    if (calls === 1) return new Response('nope', { status: 404 });
    return jsonResponse({ recovered: true });
  };
  const client = createHttpClient({ fetchImpl, retries: 0 });
  await assert.rejects(client.getJson('https://example.test/x'), (error) => {
    assert.equal(error.code, 'http');
    assert.equal(error.status, 404);
    assert.equal(error.retryable, false);
    return true;
  });
  const second = await client.getJson('https://example.test/x');
  assert.deepEqual(second, { recovered: true });
  assert.equal(calls, 2);
});

test('deterministic 404 never retries', async () => {
  let calls = 0;
  const fetchImpl = async () => {
    calls += 1;
    return new Response('missing', { status: 404 });
  };
  const client = createHttpClient({ fetchImpl, retries: 2 });
  await assert.rejects(client.getJson('https://example.test/missing'));
  assert.equal(calls, 1);
});

test('transient statuses and network failures retry in a bounded way', async () => {
  const scenarios = [
    { status: 429 },
    { status: 503 },
    { network: true },
  ];
  for (const scenario of scenarios) {
    let calls = 0;
    const fetchImpl = async () => {
      calls += 1;
      if (calls < 3) {
        if (scenario.network) throw new TypeError('fetch failed');
        return new Response('busy', { status: scenario.status });
      }
      return jsonResponse({ ok: scenario.status ?? 'network' });
    };
    const client = createHttpClient({ fetchImpl, retries: 2, retryDelayMs: 1 });
    const data = await client.getJson(`https://example.test/retry-${JSON.stringify(scenario)}`);
    assert.deepEqual(data, { ok: scenario.status ?? 'network' });
    assert.equal(calls, 3);
  }
});

test('caller abort is classified as aborted', async () => {
  const fetchImpl = (url, { signal }) =>
    new Promise((resolve, reject) => {
      signal.addEventListener('abort', () => reject(signal.reason), { once: true });
    });
  const client = createHttpClient({ fetchImpl, timeoutMs: 5_000, retries: 0 });
  const controller = new AbortController();
  const pending = client.getJson('https://example.test/slow', { signal: controller.signal });
  controller.abort();
  await assert.rejects(pending, (error) => {
    assert.equal(error.code, 'aborted');
    assert.equal(error.retryable, false);
    return true;
  });
});

const abortableFetch = (onCall) => (url, { signal }) =>
  new Promise((resolve, reject) => {
    onCall(signal);
    const timer = setTimeout(() => resolve(jsonResponse({ ok: true })), 10);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    }, { once: true });
  });

test('a caller that arrives after an abort starts a fresh request', async () => {
  const signals = [];
  const client = createHttpClient({
    fetchImpl: abortableFetch((signal) => signals.push(signal)),
    retries: 0,
  });
  const first = new AbortController();
  const firstResult = client.getJson('https://example.test/birds', { signal: first.signal });
  first.abort();
  const second = new AbortController();
  const secondResult = client.getJson('https://example.test/birds', { signal: second.signal });
  await assert.rejects(firstResult, (error) => error.code === 'aborted');
  assert.deepEqual(await secondResult, { ok: true });
  assert.equal(signals.length, 2);
  assert.equal(signals[0].aborted, true);
});

test('aborting one caller keeps the shared request for the other caller', async () => {
  const signals = [];
  const client = createHttpClient({
    fetchImpl: abortableFetch((signal) => signals.push(signal)),
    retries: 0,
  });
  const first = new AbortController();
  const firstResult = client.getJson('https://example.test/birds', { signal: first.signal });
  const secondResult = client.getJson('https://example.test/birds');
  first.abort();
  await assert.rejects(firstResult, (error) => error.code === 'aborted');
  assert.deepEqual(await secondResult, { ok: true });
  assert.equal(signals.length, 1);
  assert.equal(signals[0].aborted, false);
});

test('deadline expiry is classified as timeout', async () => {
  const fetchImpl = (url, { signal }) =>
    new Promise((resolve, reject) => {
      signal.addEventListener('abort', () => reject(signal.reason), { once: true });
    });
  const client = createHttpClient({ fetchImpl, timeoutMs: 15, retries: 0 });
  await assert.rejects(client.getJson('https://example.test/hang'), (error) => {
    assert.equal(error.code, 'timeout');
    return true;
  });
});

test('malformed JSON maps to invalid-json and preserves cause without echoing payloads', async () => {
  const fetchImpl = async () =>
    new Response('definitely-not-json', {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  const client = createHttpClient({ fetchImpl, retries: 0 });
  await assert.rejects(client.getJson('https://example.test/broken'), (error) => {
    assert.equal(error.code, 'invalid-json');
    assert.equal(error.retryable, false);
    assert.ok(error.cause instanceof SyntaxError);
    assert.equal(typeof error.message, 'string');
    assert.ok(!error.message.includes('definitely-not-json'));
    return true;
  });
});

test('clear drops cached entries', async () => {
  let calls = 0;
  const fetchImpl = async () => {
    calls += 1;
    return jsonResponse({ n: calls });
  };
  const client = createHttpClient({ fetchImpl, retries: 0 });
  await client.getJson('https://example.test/a');
  client.clear();
  const fresh = await client.getJson('https://example.test/a');
  assert.deepEqual(fresh, { n: 2 });
});

test('AppRequestError carries stable fields', () => {
  const cause = new Error('root');
  const error = new AppRequestError('http', 'HTTP 500', {
    status: 500,
    retryable: true,
    cause,
  });
  assert.equal(error.name, 'AppRequestError');
  assert.equal(error.code, 'http');
  assert.equal(error.status, 500);
  assert.equal(error.retryable, true);
  assert.equal(error.cause, cause);
});