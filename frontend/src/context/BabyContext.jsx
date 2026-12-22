import { useCallback, useEffect, useMemo, useState } from 'react';
import { BabyContext } from './useBaby';
import { useAuth } from './useAuth';
import api, { extractApiError } from '../services/api';

const SELECTED_BABY_STORAGE_KEY = 'tw_selected_baby_id';

export function BabyProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [babies, setBabies] = useState([]);
  const [selectedBabyId, setSelectedBabyId] = useState(() => {
    const saved = localStorage.getItem(SELECTED_BABY_STORAGE_KEY);
    return saved ? Number(saved) : null;
  });
  const [loadingBabies, setLoadingBabies] = useState(false);
  const [babiesError, setBabiesError] = useState('');

  const reconcileSelection = useCallback((list, preferredId = null) => {
    if (!list.length) {
      setSelectedBabyId(null);
      localStorage.removeItem(SELECTED_BABY_STORAGE_KEY);
      return;
    }
    setSelectedBabyId((current) => {
      const targetId = preferredId ?? current;
      const match = list.find((b) => b.id === targetId);
      const nextId = match ? match.id : list[0].id;
      localStorage.setItem(SELECTED_BABY_STORAGE_KEY, String(nextId));
      return nextId;
    });
  }, []);

  const refreshBabies = useCallback(async () => {
    if (!isAuthenticated) {
      setBabies([]);
      setSelectedBabyId(null);
      return [];
    }
    setLoadingBabies(true);
    setBabiesError('');
    try {
      const res = await api.get('/babies');
      const list = res.data?.data || [];
      setBabies(list);
      reconcileSelection(list);
      return list;
    } catch (err) {
      setBabiesError(extractApiError(err, 'Failed to load baby profiles.'));
      return [];
    } finally {
      setLoadingBabies(false);
    }
  }, [isAuthenticated, reconcileSelection]);

  useEffect(() => {
    let active = true;
    async function syncBabies() {
      if (!isAuthenticated) {
        return;
      }
      try {
        const res = await api.get('/babies');
        const list = res.data?.data || [];
        if (active) {
          setBabies(list);
          reconcileSelection(list);
          setBabiesError('');
        }
      } catch (err) {
        if (active) {
          setBabiesError(extractApiError(err, 'Failed to load baby profiles.'));
        }
      } finally {
        if (active) {
          setLoadingBabies(false);
        }
      }
    }
    syncBabies();
    return () => {
      active = false;
    };
  }, [isAuthenticated, reconcileSelection]);

  const selectBaby = useCallback(
    (babyId) => {
      const numericId = Number(babyId);
      if (babies.some((b) => b.id === numericId)) {
        setSelectedBabyId(numericId);
        localStorage.setItem(SELECTED_BABY_STORAGE_KEY, String(numericId));
      }
    },
    [babies]
  );

  const createBaby = useCallback(
    async (payload) => {
      const res = await api.post('/babies', payload);
      const created = res.data?.data;
      setBabies((prev) => {
        const next = [...prev, created];
        reconcileSelection(next, created.id);
        return next;
      });
      return created;
    },
    [reconcileSelection]
  );

  const updateBaby = useCallback(async (babyId, payload) => {
    const res = await api.put(`/babies/${babyId}`, payload);
    const updated = res.data?.data;
    setBabies((prev) => prev.map((b) => (b.id === babyId ? updated : b)));
    return updated;
  }, []);

  const deleteBaby = useCallback(
    async (babyId) => {
      await api.delete(`/babies/${babyId}`);
      setBabies((prev) => {
        const next = prev.filter((b) => b.id !== babyId);
        reconcileSelection(next);
        return next;
      });
    },
    [reconcileSelection]
  );

  const uploadBabyPhoto = useCallback(async (babyId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post(`/babies/${babyId}/photo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    const updated = res.data?.data;
    setBabies((prev) => prev.map((b) => (b.id === babyId ? updated : b)));
    return updated;
  }, []);

  const deleteBabyPhoto = useCallback(async (babyId) => {
    const res = await api.delete(`/babies/${babyId}/photo`);
    const updated = res.data?.data;
    setBabies((prev) => prev.map((b) => (b.id === babyId ? updated : b)));
    return updated;
  }, []);

  const selectedBaby = useMemo(
    () => babies.find((b) => b.id === selectedBabyId) || babies[0] || null,
    [babies, selectedBabyId]
  );

  const value = useMemo(
    () => ({
      babies,
      selectedBaby,
      selectedBabyId: selectedBaby?.id || null,
      loadingBabies,
      babiesError,
      selectBaby,
      refreshBabies,
      createBaby,
      updateBaby,
      deleteBaby,
      uploadBabyPhoto,
      deleteBabyPhoto,
    }),
    [
      babies,
      selectedBaby,
      loadingBabies,
      babiesError,
      selectBaby,
      refreshBabies,
      createBaby,
      updateBaby,
      deleteBaby,
      uploadBabyPhoto,
      deleteBabyPhoto,
    ]
  );

  return <BabyContext.Provider value={value}>{children}</BabyContext.Provider>;
}
