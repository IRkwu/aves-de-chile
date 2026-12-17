import { reportDiagnostic } from './diagnostics.js';

export class AppRequestError extends Error {
  constructor(code, message, { status = null, retryable = false, cause = null } = {}) {
    super(message);
    this.name = 'AppRequestError';
    this.code = code;
    this.status = status;
    this.retryable = retryable;
    this.cause = cause;
  }
}

const RETRYABLE_STATUSES = new Set([408, 429]);
const isRetryableStatus = (status) => status >= 500 || RETRYABLE_STATUSES.has(status);

const createAbortError = (reason) =>
  new AppRequestError('aborted', 'The request was aborted.', {
    retryable: false,
    cause: reason ?? null,
  });

const isAbortReason = (error) =>
  error instanceof Error && (error.name === 'AbortError' || error.name === 'TimeoutError');

const waitForRetryDelay = (ms, signal) =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(createAbortError(signal.reason));
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(createAbortError(signal.reason));
      },
      { once: true },
    );
  });

export function createHttpClient({
  fetchImpl = fetch,
  timeoutMs = 12000,
  retries = 2,
  retryDelayMs = 350,
} = {}) {
  const cache = new Map();
  const inflight = new Map();

  async function attemptOnce(url, outerSignal) {
    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort(new DOMException(`Timed out after ${timeoutMs}ms`, 'TimeoutError'));
    }, timeoutMs);
    const handleOuterAbort = () => controller.abort(outerSignal.reason);
    if (outerSignal) {
      if (outerSignal.aborted) {
        clearTimeout(timer);
        throw createAbortError(outerSignal.reason);
      }
      outerSignal.addEventListener('abort', handleOuterAbort, { once: true });
    }
    try {
      const response = await fetchImpl(url, { signal: controller.signal });
      if (!response.ok) {
        throw new AppRequestError('http', `HTTP ${response.status} from ${url}`, {
          status: response.status,
          retryable: isRetryableStatus(response.status),
        });
      }
      let data;
      try {
        data = await response.json();
      } catch (parseError) {
        throw new AppRequestError('invalid-json', `The response from ${url} is not valid JSON.`, {
          retryable: false,
          cause: parseError,
        });
      }
      return data;
    } catch (error) {
      if (error instanceof AppRequestError) throw error;
      if (timedOut) {
        throw new AppRequestError('timeout', `The request to ${url} timed out.`, {
          retryable: false,
          cause: error,
        });
      }
      if (isAbortReason(error)) {
        throw new AppRequestError('aborted', 'The request was aborted.', {
          retryable: false,
          cause: error,
        });
      }
      if (error instanceof TypeError) {
        throw new AppRequestError('network', `The request to ${url} failed at the network level.`, {
          retryable: true,
          cause: error,
        });
      }
      throw new AppRequestError('network', `The request to ${url} failed unexpectedly.`, {
        retryable: false,
        cause: error,
      });
    } finally {
      clearTimeout(timer);
      outerSignal?.removeEventListener('abort', handleOuterAbort);
    }
  }

  async function requestWithRetries(url, outerSignal) {
    let lastError = null;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      try {
        return await attemptOnce(url, outerSignal);
      } catch (error) {
        lastError = error;
        if (!(error instanceof AppRequestError) || !error.retryable || attempt === retries) break;
        await waitForRetryDelay(retryDelayMs, outerSignal);
      }
    }
    throw lastError;
  }

  function followRequest(url, entry, signal) {
    entry.callers += 1;
    return new Promise((resolve, reject) => {
      let settled = false;
      const release = () => {
        if (settled) return false;
        settled = true;
        entry.callers -= 1;
        signal?.removeEventListener('abort', handleAbort);
        return true;
      };
      function handleAbort() {
        if (!release()) return;
        reject(createAbortError(signal.reason));
        if (entry.callers === 0) {
          if (inflight.get(url) === entry) inflight.delete(url);
          entry.controller.abort(signal.reason);
        }
      }
      signal?.addEventListener('abort', handleAbort, { once: true });
      entry.promise.then(
        (data) => {
          if (release()) resolve(data);
        },
        (error) => {
          if (release()) reject(error);
        },
      );
    });
  }

  async function getJson(url, { signal, bypassCache = false } = {}) {
    if (!bypassCache && cache.has(url)) return cache.get(url);
    if (signal?.aborted) throw createAbortError(signal.reason);
    let entry = inflight.get(url);
    if (!entry) {
      const controller = new AbortController();
      const created = { controller, callers: 0, promise: null };
      created.promise = requestWithRetries(url, controller.signal)
        .then((data) => {
          cache.set(url, data);
          return data;
        })
        .catch((error) => {
          reportDiagnostic('request-failure', { url, code: error.code, status: error.status });
          throw error;
        })
        .finally(() => {
          if (inflight.get(url) === created) inflight.delete(url);
        });
      inflight.set(url, created);
      entry = created;
    }
    return followRequest(url, entry, signal);
  }

  function clear() {
    cache.clear();
    inflight.clear();
  }

  return { getJson, clear };
}