"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DashboardContentSkeleton } from "@/app/(admin)/admin/_components/AdminPageSkeletons";
import {
  useAdminShows,
  useAdminWholesalerBalances,
  useAdminWorkspaceData,
} from "@/app/(admin)/admin/_components/AdminWorkspaceDataProvider";
import { fetchWholesalerBalanceSnapshots } from "@/src/lib/api/wholesalers";
import { fetchCompletedShowProfit, type ShowDTO } from "@/src/lib/api/shows";
import { fetchCompletedShowProfitTotal } from "@/app/(admin)/admin/_lib/showFinancialSummary";
import {
  getComparablePriorMonthBounds,
  getMonthToDateBounds,
} from "@/lib/monthRange";
import {
  formatWeekRangeCompact,
  getCurrentWeekBounds,
  isDateInWeek,
} from "@/lib/weekRange";
import { formatCurrency } from "@/lib/format";
import {
  fetchBusinessExpenses,
  fetchBusinessExpensesTotal,
  type BusinessExpenseDTO,
} from "@/src/lib/api/business-expenses";
import {
  fetchInventoryInvested,
  fetchInventoryPurchases,
  type InventoryPurchaseDTO,
} from "@/src/lib/api/inventory-purchases";
import { WorkspaceGrid, WorkspaceGridItem } from "../_components/WorkspaceGrid";
import { useDashboardPageHeaderProps } from "./_components/DashboardPageHeader";
import { DashboardWeekHero } from "./_components/DashboardWeekHero";
import { DashboardWorkspaceOverview } from "./_components/DashboardWorkspaceOverview";
import { DashboardTrendStrip } from "./_components/DashboardTrendStrip";
import { AdminWorkspacePageLayout } from "../_components/AdminWorkspacePageLayout";
import {
  buildDashboardHeroSummary,
  countCompletedShowsThisWeek,
  sumVendorBalanceTotal,
} from "./_lib/dashboardSummary";
import { countActiveShows } from "@/app/(admin)/admin/_lib/workspaceAttentionItems";
import {
  buildDashboardWorkspaceCards,
  computeBusinessHealthRemaining,
} from "./_lib/dashboardWorkspaceCards";
import {
  buildDashboardTrendStrip,
  countCompletedShowsInRange,
} from "./_lib/dashboardTrendStrip";

const PURCHASES_LOOKBACK_DAYS = 30;

function parseAmount(value: string): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export default function AdminDashboardPage() {
  const pageHeader = useDashboardPageHeaderProps();
  const weekBounds = useMemo(() => getCurrentWeekBounds(), []);
  const {
    shows,
    loading: showsLoading,
    error: showsError,
    refresh: refreshShows,
  } = useAdminShows();
  const {
    balances,
    loading: balancesLoading,
    error: balancesError,
    refresh: refreshBalances,
  } = useAdminWholesalerBalances();
  const { getPeriodPlan } = useAdminWorkspaceData();

  const coreDataReady =
    !showsLoading &&
    !balancesLoading &&
    (shows != null || showsError != null) &&
    (balances != null || balancesError != null);

  const [weekProfit, setWeekProfit] = useState<number | null>(null);
  const [weekProfitLoading, setWeekProfitLoading] = useState(false);
  const [weekProfitError, setWeekProfitError] = useState<string | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [inventoryTotal, setInventoryTotal] = useState<number | null>(null);
  const [expensesTotal, setExpensesTotal] = useState<number | null>(null);
  const [inventoryPurchases, setInventoryPurchases] = useState<
    InventoryPurchaseDTO[]
  >([]);
  const [businessExpenses, setBusinessExpenses] = useState<
    BusinessExpenseDTO[]
  >([]);
  const [purchasesError, setPurchasesError] = useState(false);
  const [businessHealthError, setBusinessHealthError] = useState(false);
  const [ownerRemaining, setOwnerRemaining] = useState(0);
  const [taxRemaining, setTaxRemaining] = useState(0);
  const [reinvestRemaining, setReinvestRemaining] = useState(0);
  const [hasPeriodPlan, setHasPeriodPlan] = useState(false);
  const [trendLoading, setTrendLoading] = useState(true);
  const [mtdProfit, setMtdProfit] = useState<number | null>(null);
  const [priorMonthProfit, setPriorMonthProfit] = useState<number | null>(null);
  const [mtdShowCount, setMtdShowCount] = useState<number | null>(null);
  const [priorMonthShowCount, setPriorMonthShowCount] = useState<number | null>(
    null,
  );
  const [trendProfitUnavailable, setTrendProfitUnavailable] = useState(false);
  const [trendShowsUnavailable, setTrendShowsUnavailable] = useState(false);
  const [priorComparisonAvailable, setPriorComparisonAvailable] =
    useState(false);
  const [trendVendorBalance, setTrendVendorBalance] = useState<number | null>(
    null,
  );
  const [priorVendorBalance, setPriorVendorBalance] = useState<number | null>(
    null,
  );
  const [
    vendorSnapshotComparisonAvailable,
    setVendorSnapshotComparisonAvailable,
  ] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const weekProfitRunIdRef = useRef(0);
  const overviewRunIdRef = useRef(0);
  const trendRunIdRef = useRef(0);
  const monthBounds = useMemo(() => getMonthToDateBounds(), []);

  const showList = useMemo(() => shows ?? [], [shows]);

  useEffect(() => {
    if (!coreDataReady) return;

    const runId = ++weekProfitRunIdRef.current;
    let cancelled = false;
    setWeekProfitLoading(true);
    setWeekProfitError(null);
    setWeekProfit(null);

    const closedThisWeek = showList.filter((s) => {
      const st = (s.status ?? "").toUpperCase();
      return (
        st === "COMPLETED" &&
        isDateInWeek(s.show_date, weekBounds.startStr, weekBounds.endStr)
      );
    });

    if (closedThisWeek.length === 0) {
      setWeekProfit(0);
      setWeekProfitLoading(false);
      return;
    }

    void fetchCompletedShowProfitTotal(weekBounds.startStr, weekBounds.endStr)
      .then((total) => {
        if (!cancelled && weekProfitRunIdRef.current === runId) {
          setWeekProfit(total);
        }
      })
      .catch((e) => {
        if (!cancelled && weekProfitRunIdRef.current === runId) {
          setWeekProfitError(
            e instanceof Error ? e.message : "Could not load week profit.",
          );
        }
      })
      .finally(() => {
        if (!cancelled && weekProfitRunIdRef.current === runId) {
          setWeekProfitLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    reloadToken,
    coreDataReady,
    weekBounds.startStr,
    weekBounds.endStr,
    showList,
  ]);

  useEffect(() => {
    if (!coreDataReady) return;

    const runId = ++overviewRunIdRef.current;
    let cancelled = false;
    setOverviewLoading(true);
    setPurchasesError(false);
    setBusinessHealthError(false);

    Promise.all([
      Promise.all([
        fetchInventoryInvested(PURCHASES_LOOKBACK_DAYS),
        fetchInventoryPurchases(PURCHASES_LOOKBACK_DAYS),
        fetchBusinessExpensesTotal(PURCHASES_LOOKBACK_DAYS),
        fetchBusinessExpenses(PURCHASES_LOOKBACK_DAYS),
      ])
        .then(
          ([
            inventoryInvested,
            purchaseRows,
            expensesTotalResponse,
            expenseRows,
          ]) => {
            if (cancelled || overviewRunIdRef.current !== runId) return;
            setInventoryTotal(parseAmount(inventoryInvested.total));
            setInventoryPurchases(purchaseRows);
            setExpensesTotal(parseAmount(expensesTotalResponse.total));
            setBusinessExpenses(expenseRows);
          },
        )
        .catch(() => {
          if (cancelled || overviewRunIdRef.current !== runId) return;
          setPurchasesError(true);
          setInventoryTotal(null);
          setInventoryPurchases([]);
          setExpensesTotal(null);
          setBusinessExpenses([]);
        }),
      getPeriodPlan(weekBounds.startStr, reloadToken > 0)
        .then(({ payout, allocations }) => {
          if (cancelled || overviewRunIdRef.current !== runId) return;
          const remaining = computeBusinessHealthRemaining({
            taxTarget: payout.taxReserve,
            reinvestTarget: payout.reinvestmentReserve,
            ownerTarget: payout.allowedPayoutForPeriod,
            taxRecorded: allocations.taxSetAside.recorded,
            reinvestRecorded: allocations.reinvestmentSetAside.recorded,
            ownerRecorded: payout.ownerPaidThisPeriod,
            completedShowCount: payout.completedShowCount,
          });
          setOwnerRemaining(remaining.ownerRemaining);
          setTaxRemaining(remaining.taxRemaining);
          setReinvestRemaining(remaining.reinvestRemaining);
          setHasPeriodPlan(remaining.hasPeriodPlan);
        })
        .catch(() => {
          if (cancelled || overviewRunIdRef.current !== runId) return;
          setBusinessHealthError(true);
          setOwnerRemaining(0);
          setTaxRemaining(0);
          setReinvestRemaining(0);
          setHasPeriodPlan(false);
        }),
    ]).finally(() => {
      if (!cancelled && overviewRunIdRef.current === runId) {
        setOverviewLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [reloadToken, weekBounds.startStr, coreDataReady, getPeriodPlan]);

  useEffect(() => {
    if (!coreDataReady) return;

    const runId = ++trendRunIdRef.current;
    let cancelled = false;
    setTrendLoading(true);
    setTrendProfitUnavailable(false);
    setTrendShowsUnavailable(showsError != null);
    setPriorComparisonAvailable(false);
    setTrendVendorBalance(null);
    setPriorVendorBalance(null);
    setVendorSnapshotComparisonAvailable(false);
    setMtdProfit(null);
    setPriorMonthProfit(null);
    setMtdShowCount(null);
    setPriorMonthShowCount(null);

    const priorBounds = getComparablePriorMonthBounds(monthBounds);

    const setMtdShowCountFromShows = () => {
      if (showsError != null) {
        setTrendShowsUnavailable(true);
        setMtdShowCount(null);
        return;
      }
      setMtdShowCount(
        countCompletedShowsInRange(
          showList,
          monthBounds.startStr,
          monthBounds.endStr,
        ),
      );
    };

    const setPriorShowCountFromShows = () => {
      if (priorBounds == null || showsError != null) return;
      setPriorMonthShowCount(
        countCompletedShowsInRange(
          showList,
          priorBounds.startStr,
          priorBounds.endStr,
        ),
      );
      setPriorComparisonAvailable(true);
    };

    const profitRequests: Promise<void>[] = [
      fetchCompletedShowProfit(monthBounds.startStr, monthBounds.endStr)
        .then((mtd) => {
          if (cancelled || trendRunIdRef.current !== runId) return;
          const total = Number(mtd.total_profit);
          setMtdProfit(Number.isFinite(total) ? total : 0);
          setMtdShowCount(mtd.show_count);
        })
        .catch(() => {
          if (cancelled || trendRunIdRef.current !== runId) return;
          setTrendProfitUnavailable(true);
          setMtdProfit(null);
          setMtdShowCountFromShows();
        }),
    ];

    if (priorBounds != null) {
      profitRequests.push(
        fetchCompletedShowProfit(priorBounds.startStr, priorBounds.endStr)
          .then((prior) => {
            if (cancelled || trendRunIdRef.current !== runId) return;
            const total = Number(prior.total_profit);
            setPriorMonthProfit(Number.isFinite(total) ? total : 0);
            setPriorMonthShowCount(prior.show_count);
            setPriorComparisonAvailable(true);
          })
          .catch(() => {
            if (cancelled || trendRunIdRef.current !== runId) return;
            setPriorMonthProfit(null);
            setPriorShowCountFromShows();
          }),
      );
    }

    const snapshotRequests: Promise<void>[] = [];
    if (priorBounds != null && balancesError == null) {
      snapshotRequests.push(
        fetchWholesalerBalanceSnapshots([
          monthBounds.endStr,
          priorBounds.endStr,
        ])
          .then((response) => {
            if (cancelled || trendRunIdRef.current !== runId) return;
            const byDate = new Map(
              response.snapshots.map((snapshot) => [
                snapshot.as_of,
                Number(snapshot.total_outstanding),
              ]),
            );
            const current = byDate.get(monthBounds.endStr);
            const prior = byDate.get(priorBounds.endStr);
            if (current != null && Number.isFinite(current)) {
              setTrendVendorBalance(current);
            }
            if (prior != null && Number.isFinite(prior)) {
              setPriorVendorBalance(prior);
            }
            if (
              current != null &&
              Number.isFinite(current) &&
              prior != null &&
              Number.isFinite(prior)
            ) {
              setVendorSnapshotComparisonAvailable(true);
            }
          })
          .catch(() => {
            if (cancelled || trendRunIdRef.current !== runId) return;
            setTrendVendorBalance(null);
            setPriorVendorBalance(null);
            setVendorSnapshotComparisonAvailable(false);
          }),
      );
    }

    Promise.all([...profitRequests, ...snapshotRequests]).finally(() => {
      if (!cancelled && trendRunIdRef.current === runId) {
        setTrendLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [
    reloadToken,
    monthBounds,
    showList,
    showsError,
    balancesError,
    coreDataReady,
  ]);

  const heroSummary = useMemo(() => {
    return buildDashboardHeroSummary(
      {
        shows: (shows ?? []) as ShowDTO[],
        weekProfit: weekProfitLoading ? null : weekProfit,
        weekProfitError,
        totalVendorBalance:
          balances === null ? null : sumVendorBalanceTotal(balances),
        balancesError,
        showsError,
        completedThisWeekCount: countCompletedShowsThisWeek(
          shows ?? [],
          weekBounds.startStr,
          weekBounds.endStr,
        ),
        openShowsCount: countActiveShows(shows ?? []),
      },
      formatCurrency,
    );
  }, [
    weekProfit,
    weekProfitLoading,
    weekProfitError,
    balances,
    balancesError,
    showsError,
    shows,
    weekBounds.startStr,
    weekBounds.endStr,
  ]);

  const workspaceCards = useMemo(() => {
    return buildDashboardWorkspaceCards({
      shows: shows ?? [],
      weekStartStr: weekBounds.startStr,
      weekEndStr: weekBounds.endStr,
      showsError,
      balances: balances ?? [],
      balancesError,
      inventoryTotal,
      expensesTotal,
      purchases: inventoryPurchases,
      expenses: businessExpenses,
      purchasesError,
      ownerRemaining,
      taxRemaining,
      reinvestRemaining,
      hasPeriodPlan,
      businessHealthError,
      formatCurrency,
    });
  }, [
    shows,
    weekBounds.startStr,
    weekBounds.endStr,
    showsError,
    balances,
    balancesError,
    inventoryTotal,
    expensesTotal,
    inventoryPurchases,
    businessExpenses,
    purchasesError,
    ownerRemaining,
    taxRemaining,
    reinvestRemaining,
    hasPeriodPlan,
    businessHealthError,
  ]);

  const trendStrip = useMemo(() => {
    const balanceTotal =
      balances === null ? null : sumVendorBalanceTotal(balances);
    return buildDashboardTrendStrip({
      mtdProfit,
      priorMonthProfit,
      mtdShowCount,
      priorMonthShowCount,
      totalVendorBalance: trendVendorBalance ?? balanceTotal,
      priorVendorBalance,
      profitUnavailable: trendProfitUnavailable,
      showsUnavailable: trendShowsUnavailable || showsError != null,
      vendorBalanceUnavailable: balancesError != null,
      priorComparisonAvailable,
      vendorSnapshotComparisonAvailable,
      formatCurrency,
    });
  }, [
    mtdProfit,
    priorMonthProfit,
    mtdShowCount,
    priorMonthShowCount,
    balances,
    trendVendorBalance,
    priorVendorBalance,
    trendProfitUnavailable,
    trendShowsUnavailable,
    showsError,
    balancesError,
    priorComparisonAvailable,
    vendorSnapshotComparisonAvailable,
  ]);

  const handleRetry = () => {
    setReloadToken((v) => v + 1);
    void refreshShows(true);
    void refreshBalances(true);
  };

  if (!coreDataReady) {
    return (
      <AdminWorkspacePageLayout containerTier="full" pageHeader={pageHeader}>
        <DashboardContentSkeleton />
      </AdminWorkspacePageLayout>
    );
  }

  return (
    <AdminWorkspacePageLayout containerTier="full" pageHeader={pageHeader}>
      <WorkspaceGrid variant="stack">
        <WorkspaceGridItem span="full">
          <DashboardWeekHero
            weekRangeLabel={formatWeekRangeCompact(weekBounds)}
            summary={heroSummary}
            weekProfitError={weekProfitError}
            weekProfitLoading={weekProfitLoading}
            onRetry={handleRetry}
          />
        </WorkspaceGridItem>
        <WorkspaceGridItem span="full">
          <DashboardWorkspaceOverview
            cards={workspaceCards}
            loading={overviewLoading}
          />
        </WorkspaceGridItem>
        <WorkspaceGridItem span="full">
          <DashboardTrendStrip model={trendStrip} loading={trendLoading} />
        </WorkspaceGridItem>
      </WorkspaceGrid>
    </AdminWorkspacePageLayout>
  );
}
