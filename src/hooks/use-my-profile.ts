import { useCallback, useEffect, useState } from 'react';
import { api, type MyProfileResponse } from '@/api/client';

export function useMyProfile() {
  const [data, setData] = useState<MyProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const next = await api.getMyProfile();
      setData(next);
      setError('');
      return next;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load your profile');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, setData, loading, error, reload };
}
