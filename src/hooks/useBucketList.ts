import { useCallback, useEffect, useMemo, useState } from 'react';
import { ADVENTURES, Adventure } from '../data/adventures';

export type BucketStatus = 'planned' | 'completed';

export interface BucketListItem {
  adventureId: string;
  status: BucketStatus;
  addedAt: string;
}

const STORAGE_KEY = 'bharatthrill_3d_bucket_list_v1';

const DEFAULT_STARTER_ITEMS: BucketListItem[] = [
  {
    adventureId: 'rishikesh-bungee-83m',
    status: 'planned',
    addedAt: '2026-12-01T10:00:00.000Z',
  },
  {
    adventureId: 'bir-billing-paragliding',
    status: 'completed',
    addedAt: '2026-11-18T14:30:00.000Z',
  },
];

function readBucketListFromStorage(): BucketListItem[] {
  if (typeof window === 'undefined') return DEFAULT_STARTER_ITEMS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STARTER_ITEMS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_STARTER_ITEMS;
    const validIds = new Set(ADVENTURES.map((a) => a.id));
    return parsed.filter(
      (item): item is BucketListItem =>
        Boolean(item) &&
        typeof item.adventureId === 'string' &&
        validIds.has(item.adventureId) &&
        (item.status === 'planned' || item.status === 'completed')
    );
  } catch {
    return DEFAULT_STARTER_ITEMS;
  }
}

export function useBucketList() {
  const [items, setItems] = useState<BucketListItem[]>(readBucketListFromStorage);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [items]);

  const isSaved = useCallback(
    (adventureId: string) => items.some((item) => item.adventureId === adventureId),
    [items]
  );

  const getStatus = useCallback(
    (adventureId: string): BucketStatus | null => {
      const found = items.find((item) => item.adventureId === adventureId);
      return found ? found.status : null;
    },
    [items]
  );

  const toggleSave = useCallback((adventureId: string) => {
    setItems((prev) => {
      const exists = prev.some((item) => item.adventureId === adventureId);
      if (exists) {
        return prev.filter((item) => item.adventureId !== adventureId);
      }
      return [
        ...prev,
        {
          adventureId,
          status: 'planned',
          addedAt: new Date().toISOString(),
        },
      ];
    });
  }, []);

  const addIfMissing = useCallback((adventureId: string, status: BucketStatus = 'planned') => {
    setItems((prev) => {
      const idx = prev.findIndex((item) => item.adventureId === adventureId);
      if (idx >= 0) {
        if (prev[idx].status === status) return prev;
        const copy = [...prev];
        copy[idx] = { ...copy[idx], status };
        return copy;
      }
      return [
        ...prev,
        {
          adventureId,
          status,
          addedAt: new Date().toISOString(),
        },
      ];
    });
  }, []);

  const removeItem = useCallback((adventureId: string) => {
    setItems((prev) => prev.filter((item) => item.adventureId !== adventureId));
  }, []);

  const toggleStatus = useCallback((adventureId: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.adventureId === adventureId
          ? { ...item, status: item.status === 'planned' ? 'completed' : 'planned' }
          : item
      )
    );
  }, []);

  const hydratedItems = useMemo(() => {
    const adventureMap = new Map<string, Adventure>(ADVENTURES.map((a) => [a.id, a]));
    return items
      .map((item) => {
        const adventure = adventureMap.get(item.adventureId);
        return adventure ? { ...item, adventure } : null;
      })
      .filter((entry): entry is BucketListItem & { adventure: Adventure } => entry !== null);
  }, [items]);

  const totalBudgetInr = useMemo(
    () => hydratedItems.reduce((sum, entry) => sum + entry.adventure.priceInr, 0),
    [hydratedItems]
  );

  const plannedBudgetInr = useMemo(
    () =>
      hydratedItems
        .filter((entry) => entry.status === 'planned')
        .reduce((sum, entry) => sum + entry.adventure.priceInr, 0),
    [hydratedItems]
  );

  const completedCount = useMemo(
    () => hydratedItems.filter((entry) => entry.status === 'completed').length,
    [hydratedItems]
  );

  const totalCatalogCount = ADVENTURES.length;
  const completionPct = Math.round((completedCount / totalCatalogCount) * 100);

  return {
    items: hydratedItems,
    savedCount: hydratedItems.length,
    completedCount,
    totalCatalogCount,
    completionPct,
    totalBudgetInr,
    plannedBudgetInr,
    isSaved,
    getStatus,
    toggleSave,
    addIfMissing,
    removeItem,
    toggleStatus,
  };
}
