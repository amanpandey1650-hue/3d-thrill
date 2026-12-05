import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ADVENTURES, Adventure } from '../data/adventures';
import { getGuestToken, supabase } from '../lib/supabase';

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
  const [cloudSynced, setCloudSynced] = useState<boolean>(false);
  const itemsRef = useRef<BucketListItem[]>(items);
  itemsRef.current = items;

  const syncUpsert = useCallback((entry: BucketListItem) => {
    if (!supabase) return;
    const guestToken = getGuestToken();
    void supabase
      .from('bucket_list_items')
      .upsert(
        {
          guest_token: guestToken,
          adventure_id: entry.adventureId,
          status: entry.status,
          added_at: entry.addedAt,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'guest_token,adventure_id' }
      )
      .then(({ error }) => {
        if (!error) setCloudSynced(true);
      });
  }, []);

  const syncDelete = useCallback((adventureId: string) => {
    if (!supabase) return;
    const guestToken = getGuestToken();
    void supabase
      .from('bucket_list_items')
      .delete()
      .eq('guest_token', guestToken)
      .eq('adventure_id', adventureId)
      .then(({ error }) => {
        if (!error) setCloudSynced(true);
      });
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [items]);

  // Initial sync with Supabase on mount
  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    let active = true;
    const guestToken = getGuestToken();
    const validIds = new Set(ADVENTURES.map((a) => a.id));

    void (async () => {
      const { data, error } = await client
        .from('bucket_list_items')
        .select('adventure_id, status, added_at')
        .eq('guest_token', guestToken)
        .order('added_at', { ascending: false });

      if (!active || error) return;

      if (data && data.length > 0) {
        const remoteItems: BucketListItem[] = data
          .filter(
            (row): row is { adventure_id: string; status: BucketStatus; added_at: string } =>
              validIds.has(row.adventure_id) &&
              (row.status === 'planned' || row.status === 'completed')
          )
          .map((row) => ({
            adventureId: row.adventure_id,
            status: row.status,
            addedAt: row.added_at,
          }));
        setItems(remoteItems);
        setCloudSynced(true);
      } else {
        // Seed initial starter/local bucket list items to Supabase for this guest session
        const localCurrent = readBucketListFromStorage();
        if (localCurrent.length > 0) {
          const rows = localCurrent.map((entry) => ({
            guest_token: guestToken,
            adventure_id: entry.adventureId,
            status: entry.status,
            added_at: entry.addedAt,
            updated_at: new Date().toISOString(),
          }));
          const { error: seedError } = await client
            .from('bucket_list_items')
            .upsert(rows, { onConflict: 'guest_token,adventure_id' });
          if (active && !seedError) {
            setCloudSynced(true);
          }
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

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

  const toggleSave = useCallback(
    (adventureId: string) => {
      const exists = itemsRef.current.some((item) => item.adventureId === adventureId);
      if (exists) {
        setItems((prev) => prev.filter((item) => item.adventureId !== adventureId));
        syncDelete(adventureId);
        return;
      }
      const entry: BucketListItem = {
        adventureId,
        status: 'planned',
        addedAt: new Date().toISOString(),
      };
      setItems((prev) =>
        prev.some((item) => item.adventureId === adventureId) ? prev : [...prev, entry]
      );
      syncUpsert(entry);
    },
    [syncDelete, syncUpsert]
  );

  const addIfMissing = useCallback(
    (adventureId: string, status: BucketStatus = 'planned') => {
      const existing = itemsRef.current.find((item) => item.adventureId === adventureId);
      if (existing) {
        if (existing.status === status) return;
        const updated: BucketListItem = { ...existing, status };
        setItems((prev) =>
          prev.map((item) => (item.adventureId === adventureId ? updated : item))
        );
        syncUpsert(updated);
        return;
      }
      const entry: BucketListItem = {
        adventureId,
        status,
        addedAt: new Date().toISOString(),
      };
      setItems((prev) =>
        prev.some((item) => item.adventureId === adventureId) ? prev : [...prev, entry]
      );
      syncUpsert(entry);
    },
    [syncUpsert]
  );

  const removeItem = useCallback(
    (adventureId: string) => {
      setItems((prev) => prev.filter((item) => item.adventureId !== adventureId));
      syncDelete(adventureId);
    },
    [syncDelete]
  );

  const toggleStatus = useCallback(
    (adventureId: string) => {
      const existing = itemsRef.current.find((item) => item.adventureId === adventureId);
      if (!existing) return;
      const updated: BucketListItem = {
        ...existing,
        status: existing.status === 'planned' ? 'completed' : 'planned',
      };
      setItems((prev) =>
        prev.map((item) => (item.adventureId === adventureId ? updated : item))
      );
      syncUpsert(updated);
    },
    [syncUpsert]
  );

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
    cloudSynced,
    isSaved,
    getStatus,
    toggleSave,
    addIfMissing,
    removeItem,
    toggleStatus,
  };
}
