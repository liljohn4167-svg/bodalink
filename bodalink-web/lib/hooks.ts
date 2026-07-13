'use client';

import { useEffect, useState } from 'react';
import { api, ApiError } from './api';

export function useFetch<T = any>(path: string, deps: any[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancel = false;
    setLoading(true);
    api(path)
      .then((d) => {
        if (!cancel) {
          setData(d);
          setError('');
        }
      })
      .catch((e) => {
        if (!cancel) setError(e instanceof ApiError ? e.message : 'Failed to load');
      })
      .finally(() => {
        if (!cancel) setLoading(false);
      });
    return () => {
      cancel = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reload]);

  return { data, loading, error, refetch: () => setReload((r) => r + 1) };
}
