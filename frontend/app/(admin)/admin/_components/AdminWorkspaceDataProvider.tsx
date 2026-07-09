"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { VENDOR_BALANCES_INVALIDATE_EVENT } from "@/lib/vendorBalancesInvalidate";
import { WORKSPACE_INVALIDATE_EVENT } from "@/lib/workspaceInvalidate";
import {
  bindAdminWorkspaceDataInvalidation,
  getAdminPeriodPlan,
  getAdminShows,
  getAdminWholesalerBalances,
  peekAdminShows,
  peekAdminShowsError,
  peekAdminWholesalerBalances,
  peekAdminWholesalerBalancesError,
} from "@/app/(admin)/admin/_lib/adminWorkspaceDataCache";
import type { ShowDTO } from "@/src/lib/api/shows";
import type { BackendWholesalerBalanceRow } from "@/src/lib/api/wholesalers";
import type { OwnerWeeklyPayoutDTO } from "@/src/lib/api/ownerSelfPay";
import type { PeriodAllocationsDTO } from "@/src/lib/api/strategyAllocations";

type AdminWorkspaceDataContextValue = {
  shows: ShowDTO[] | null;
  showsLoading: boolean;
  showsError: string | null;
  refreshShows: (force?: boolean) => Promise<ShowDTO[]>;
  balances: BackendWholesalerBalanceRow[] | null;
  balancesLoading: boolean;
  balancesError: string | null;
  refreshBalances: (force?: boolean) => Promise<BackendWholesalerBalanceRow[]>;
  getPeriodPlan: (
    weekStart: string,
    force?: boolean,
  ) => Promise<{
    payout: OwnerWeeklyPayoutDTO;
    allocations: PeriodAllocationsDTO;
  }>;
};

const AdminWorkspaceDataContext = createContext<AdminWorkspaceDataContextValue>(
  {
    shows: null,
    showsLoading: false,
    showsError: null,
    refreshShows: async () => [],
    balances: null,
    balancesLoading: false,
    balancesError: null,
    refreshBalances: async () => [],
    getPeriodPlan: async () => {
      throw new Error("AdminWorkspaceDataProvider not mounted");
    },
  },
);

function AdminWorkspaceDataSync({
  onShowsUpdate,
  onBalancesUpdate,
}: {
  onShowsUpdate: (data: ShowDTO[] | null, error: string | null) => void;
  onBalancesUpdate: (
    data: BackendWholesalerBalanceRow[] | null,
    error: string | null,
  ) => void;
}) {
  useEffect(() => {
    let cancelled = false;

    void getAdminShows()
      .then((data) => {
        if (!cancelled) onShowsUpdate(data, null);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          onShowsUpdate(null, err instanceof Error ? err.message : String(err));
        }
      });

    void getAdminWholesalerBalances()
      .then((data) => {
        if (!cancelled) onBalancesUpdate(data, null);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          onBalancesUpdate(
            null,
            err instanceof Error ? err.message : String(err),
          );
        }
      });

    const unbind = bindAdminWorkspaceDataInvalidation();
    const onInvalidate = () => {
      void getAdminShows(true)
        .then((data) => onShowsUpdate(data, null))
        .catch((err: unknown) =>
          onShowsUpdate(null, err instanceof Error ? err.message : String(err)),
        );
      void getAdminWholesalerBalances(true)
        .then((data) => onBalancesUpdate(data, null))
        .catch((err: unknown) =>
          onBalancesUpdate(
            null,
            err instanceof Error ? err.message : String(err),
          ),
        );
    };

    window.addEventListener(WORKSPACE_INVALIDATE_EVENT, onInvalidate);
    window.addEventListener(VENDOR_BALANCES_INVALIDATE_EVENT, onInvalidate);

    return () => {
      cancelled = true;
      unbind();
      window.removeEventListener(WORKSPACE_INVALIDATE_EVENT, onInvalidate);
      window.removeEventListener(
        VENDOR_BALANCES_INVALIDATE_EVENT,
        onInvalidate,
      );
    };
  }, [onShowsUpdate, onBalancesUpdate]);

  return null;
}

export function AdminWorkspaceDataProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [shows, setShows] = useState<ShowDTO[] | null>(() => peekAdminShows());
  const [showsLoading, setShowsLoading] = useState(
    () => peekAdminShows() == null,
  );
  const [showsError, setShowsError] = useState<string | null>(() =>
    peekAdminShowsError(),
  );

  const [balances, setBalances] = useState<
    BackendWholesalerBalanceRow[] | null
  >(() => peekAdminWholesalerBalances());
  const [balancesLoading, setBalancesLoading] = useState(
    () => peekAdminWholesalerBalances() == null,
  );
  const [balancesError, setBalancesError] = useState<string | null>(() =>
    peekAdminWholesalerBalancesError(),
  );

  const onShowsUpdate = useCallback(
    (data: ShowDTO[] | null, error: string | null) => {
      setShows(data);
      setShowsError(error);
      setShowsLoading(false);
    },
    [],
  );

  const onBalancesUpdate = useCallback(
    (data: BackendWholesalerBalanceRow[] | null, error: string | null) => {
      setBalances(data);
      setBalancesError(error);
      setBalancesLoading(false);
    },
    [],
  );

  const refreshShows = useCallback(async (force = false) => {
    setShowsLoading(true);
    setShowsError(null);
    try {
      const data = await getAdminShows(force);
      setShows(data);
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setShowsError(message);
      throw err;
    } finally {
      setShowsLoading(false);
    }
  }, []);

  const refreshBalances = useCallback(async (force = false) => {
    setBalancesLoading(true);
    setBalancesError(null);
    try {
      const data = await getAdminWholesalerBalances(force);
      setBalances(data);
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setBalancesError(message);
      throw err;
    } finally {
      setBalancesLoading(false);
    }
  }, []);

  const getPeriodPlan = useCallback(
    (weekStart: string, force = false) => getAdminPeriodPlan(weekStart, force),
    [],
  );

  const value = useMemo(
    () => ({
      shows,
      showsLoading,
      showsError,
      refreshShows,
      balances,
      balancesLoading,
      balancesError,
      refreshBalances,
      getPeriodPlan,
    }),
    [
      shows,
      showsLoading,
      showsError,
      refreshShows,
      balances,
      balancesLoading,
      balancesError,
      refreshBalances,
      getPeriodPlan,
    ],
  );

  return (
    <AdminWorkspaceDataContext.Provider value={value}>
      <AdminWorkspaceDataSync
        onShowsUpdate={onShowsUpdate}
        onBalancesUpdate={onBalancesUpdate}
      />
      {children}
    </AdminWorkspaceDataContext.Provider>
  );
}

export function useAdminWorkspaceData(): AdminWorkspaceDataContextValue {
  return useContext(AdminWorkspaceDataContext);
}

export function useAdminShows() {
  const { shows, showsLoading, showsError, refreshShows } =
    useAdminWorkspaceData();
  return {
    shows,
    loading: showsLoading,
    error: showsError,
    refresh: refreshShows,
  };
}

export function useAdminWholesalerBalances() {
  const { balances, balancesLoading, balancesError, refreshBalances } =
    useAdminWorkspaceData();
  return {
    balances,
    loading: balancesLoading,
    error: balancesError,
    refresh: refreshBalances,
  };
}
