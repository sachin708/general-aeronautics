"use client";

import { useCallback, useEffect, useState } from "react";

// Runs `fetcher` on mount and whenever `key` changes.
// Returns { data, loading, error, reload }.
export function useFetch(fetcher, key = "") {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  const load = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: null }));
    try {
      const response = await fetcher();
      setState({ data: response, loading: false, error: null });
    } catch (error) {
      setState({ data: null, loading: false, error: error.message });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload: load };
}
