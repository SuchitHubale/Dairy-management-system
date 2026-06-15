import { useCallback, useEffect, useState } from 'react';
import { getApiError } from '../utils/apiError';

export function useCrudList(fetchFn, initialParams = {}) {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [params, setParams] = useState({ page: 1, limit: 10, ...initialParams });

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await fetchFn(params);
      setItems(data.data || []);
      const pag = data.pagination || {};
      setPagination({
        page: pag.page || 1,
        totalPages: pag.totalPages || 1,
        total: pag.total ?? data.count ?? 0,
        limit: pag.limit,
      });
    } catch (err) {
      setError(getApiError(err));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [fetchFn, params]);

  useEffect(() => {
    load();
  }, [load]);

  return { items, pagination, loading, error, params, setParams, reload: load };
}
