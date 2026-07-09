import { VENDOR_BALANCES_INVALIDATE_EVENT } from '@/lib/vendorBalancesInvalidate';
import { WORKSPACE_INVALIDATE_EVENT } from '@/lib/workspaceInvalidate';
import { fetchShows, type ShowDTO } from '@/src/lib/api/shows';
import {
  fetchWholesalerBalances,
  type BackendWholesalerBalanceRow,
} from '@/src/lib/api/wholesalers';
import { getOwnerSelfPayWeeklyPayout } from '@/src/lib/api/ownerSelfPay';
import {
  getPeriodAllocations,
  type PeriodAllocationsDTO,
} from '@/src/lib/api/strategyAllocations';
import type { OwnerWeeklyPayoutDTO } from '@/src/lib/api/ownerSelfPay';

/** Cached admin list data TTL — balances/shows change on mutations via invalidate events. */
const CACHE_TTL_MS = 30_000;

type CacheEntry<T> = {
  data: T | null;
  error: string | null;
  fetchedAt: number | null;
  inFlight: Promise<T> | null;
};

function createEntry<T>(): CacheEntry<T> {
  return { data: null, error: null, fetchedAt: null, inFlight: null };
}

const showsCache = createEntry<ShowDTO[]>();
const balancesCache = createEntry<BackendWholesalerBalanceRow[]>();

type PeriodPlanCacheKey = string;
const periodPlanCache = new Map<
  PeriodPlanCacheKey,
  CacheEntry<{
    payout: OwnerWeeklyPayoutDTO;
    allocations: PeriodAllocationsDTO;
  }>
>();

function isFresh(fetchedAt: number | null): boolean {
  if (fetchedAt == null) return false;
  return Date.now() - fetchedAt < CACHE_TTL_MS;
}

async function loadWithCoalesce<T>(
  entry: CacheEntry<T>,
  fetcher: () => Promise<T>,
  force = false,
): Promise<T> {
  if (!force && entry.data != null && isFresh(entry.fetchedAt)) {
    return entry.data;
  }

  if (entry.inFlight) {
    return entry.inFlight;
  }

  const promise = fetcher()
    .then((data) => {
      entry.data = data;
      entry.error = null;
      entry.fetchedAt = Date.now();
      return data;
    })
    .catch((err: unknown) => {
      const message = err instanceof Error ? err.message : String(err);
      entry.error = message;
      throw err;
    })
    .finally(() => {
      entry.inFlight = null;
    });

  entry.inFlight = promise;
  return promise;
}

export function getAdminShows(force = false): Promise<ShowDTO[]> {
  return loadWithCoalesce(showsCache, fetchShows, force);
}

export function getAdminWholesalerBalances(
  force = false,
): Promise<BackendWholesalerBalanceRow[]> {
  return loadWithCoalesce(balancesCache, fetchWholesalerBalances, force);
}

export function peekAdminShows(): ShowDTO[] | null {
  return showsCache.data;
}

export function peekAdminWholesalerBalances():
  | BackendWholesalerBalanceRow[]
  | null {
  return balancesCache.data;
}

export function peekAdminShowsError(): string | null {
  return showsCache.error;
}

export function peekAdminWholesalerBalancesError(): string | null {
  return balancesCache.error;
}

export function isAdminShowsFresh(): boolean {
  return showsCache.data != null && isFresh(showsCache.fetchedAt);
}

export function isAdminWholesalerBalancesFresh(): boolean {
  return balancesCache.data != null && isFresh(balancesCache.fetchedAt);
}

function getPeriodPlanEntry(weekStart: string) {
  let entry = periodPlanCache.get(weekStart);
  if (!entry) {
    entry = createEntry();
    periodPlanCache.set(weekStart, entry);
  }
  return entry;
}

export function getAdminPeriodPlan(
  weekStart: string,
  force = false,
): Promise<{
  payout: OwnerWeeklyPayoutDTO;
  allocations: PeriodAllocationsDTO;
}> {
  const entry = getPeriodPlanEntry(weekStart);
  return loadWithCoalesce(
    entry,
    () =>
      Promise.all([
        getOwnerSelfPayWeeklyPayout(weekStart),
        getPeriodAllocations(weekStart),
      ]).then(([payout, allocations]) => ({ payout, allocations })),
    force,
  );
}

export function invalidateAdminWorkspaceData(): void {
  showsCache.data = null;
  showsCache.error = null;
  showsCache.fetchedAt = null;
  showsCache.inFlight = null;

  balancesCache.data = null;
  balancesCache.error = null;
  balancesCache.fetchedAt = null;
  balancesCache.inFlight = null;

  periodPlanCache.clear();
}

/** Subscribe to workspace invalidate events (client-only). */
export function bindAdminWorkspaceDataInvalidation(): () => void {
  if (typeof window === 'undefined') return () => {};

  const onInvalidate = () => invalidateAdminWorkspaceData();

  window.addEventListener(WORKSPACE_INVALIDATE_EVENT, onInvalidate);
  window.addEventListener(VENDOR_BALANCES_INVALIDATE_EVENT, onInvalidate);

  return () => {
    window.removeEventListener(WORKSPACE_INVALIDATE_EVENT, onInvalidate);
    window.removeEventListener(VENDOR_BALANCES_INVALIDATE_EVENT, onInvalidate);
  };
}
