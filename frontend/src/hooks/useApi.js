import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api.js';

// Loads GET /api{path}{params} and reloads whenever they change. path null skips loading.
export function useApi(path, params) {
  const key = path ? `${path}?${JSON.stringify(params ?? {})}` : null;
  const [state, setState] = useState({ data: null, error: null, loading: Boolean(path) });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!key) return undefined;
    let live = true;
    setState(previous => ({ ...previous, loading: true, error: null }));
    api.get(path, params).then(
      data => live && setState({ data, error: null, loading: false }),
      error => live && setState({ data: null, error, loading: false }),
    );
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, version]);

  const reload = useCallback(() => setVersion(v => v + 1), []);
  return { ...state, reload, setData: data => setState(previous => ({ ...previous, data })) };
}
