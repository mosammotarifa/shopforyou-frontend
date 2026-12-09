"use client";

import { useEffect, useState } from "react";

export interface AsyncDataResult<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
  refetch: () => void;
}

/**
 * Fetches async data keyed by `key` without triggering synchronous setState inside useEffect.
 */
export function useAsyncData<T>(
  fetcher: () => Promise<T>,
  key: string
): AsyncDataResult<T> {
  const [reloadToken, setReloadToken] = useState(0);
  const fullKey = `${key}:${reloadToken}`;
  const [state, setState] = useState<{
    data: T | null;
    error: string | null;
    resolvedKey: string;
  }>({
    data: null,
    error: null,
    resolvedKey: "",
  });

  useEffect(() => {
    let cancelled = false;
    fetcher()
      .then((result) => {
        if (!cancelled) {
          setState({ data: result, error: null, resolvedKey: fullKey });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setState({
            data: null,
            error: err instanceof Error ? err.message : "Request failed",
            resolvedKey: fullKey,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [fetcher, fullKey]);

  return {
    data: state.data,
    error: state.error,
    loading: state.resolvedKey !== fullKey,
    refetch: () => setReloadToken((token) => token + 1),
  };
}
