import { useEffect, useState } from 'react';

// Runs load(signal) when a value in deps changes, and cancels the old request
// so that a slow, outdated answer cannot replace a newer one.
export function useLoad(load, deps) {
  const [state, setState] = useState({ data: null, error: '', loading: true });

  useEffect(() => {
    const controller = new AbortController();
    setState((current) => ({ ...current, error: '', loading: true }));

    load(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setState({ data, error: '', loading: false });
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setState({ data: null, error: error.message, loading: false });
        }
      });

    return () => controller.abort();
  }, deps);

  return state;
}
