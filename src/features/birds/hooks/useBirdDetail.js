import { useCallback, useEffect, useState } from 'react';
import { getBirdDetail } from '../birdApi.js';

export function useBirdDetail(bird) {
  const [state, setState] = useState({ details: null, status: 'idle', error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!bird?.uid) {
      setState({ details: null, status: 'idle', error: null });
      return undefined;
    }
    const controller = new AbortController();
    setState((previous) => ({ ...previous, status: 'loading', error: null }));
    getBirdDetail(bird, { signal: controller.signal })
      .then((details) => {
        if (controller.signal.aborted) return;
        setState({ details, status: 'success', error: null });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setState({ details: null, status: 'error', error });
      });
    return () => controller.abort();
  }, [bird, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  return { ...state, retry };
}