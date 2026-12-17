import { useCallback, useEffect, useState } from 'react';
import { listBirds } from '../birdApi.js';

export function useBirdList() {
  const [state, setState] = useState({ birds: [], status: 'idle', error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((previous) => ({ ...previous, status: 'loading', error: null }));
    listBirds({ signal: controller.signal })
      .then((birds) => {
        if (controller.signal.aborted) return;
        setState({ birds, status: 'success', error: null });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setState({ birds: [], status: 'error', error });
      });
    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  return { ...state, retry };
}