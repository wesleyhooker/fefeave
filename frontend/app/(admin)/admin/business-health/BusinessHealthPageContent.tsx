"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { dispatchWorkspaceInvalidate } from "@/lib/workspaceInvalidate";
import { getCurrentWeekBounds } from "@/lib/weekRange";
import { AdminWorkspacePageLayout } from "@/app/(admin)/admin/_components/AdminWorkspacePageLayout";
import { WORKSPACE_TOP_LEVEL_PAGE_HEADERS } from "@/app/(admin)/admin/_lib/workspaceTopLevelPageHeaders";
import { WorkspaceInlineError } from "@/app/(admin)/admin/_components/WorkspaceInlineError";
import { WorkspacePageWithRightPanel } from "@/app/(admin)/admin/_components/WorkspacePageWithRightPanel";
import {
  WORKFLOW_BH_RECORD_OWNER_PAYOUT_PANEL_TITLE,
  WORKFLOW_BH_RECORD_REINVEST_PANEL_TITLE,
  WORKFLOW_BH_RECORD_TAX_PANEL_TITLE,
  WORKFLOW_BH_SNAPSHOT_PANEL_TITLE,
} from "@/app/(admin)/admin/_lib/adminWorkflowCopy";
import {
  getOwnerActivityPage,
  getOwnerSelfPayWeeklyPayout,
  type OwnerPayoutSourceContextDTO,
  type OwnerWeeklyPayoutDTO,
} from "@/src/lib/api/ownerSelfPay";
import {
  getPeriodAllocations,
  type PeriodAllocationsDTO,
} from "@/src/lib/api/strategyAllocations";
import {
  deriveOwnerWeekStatus,
  type OwnerWeekStatus,
} from "./owner-draw/ownerWeekStatus";
import {
  ExecutionTrackingSection,
  type ExecutionPanelKind,
} from "./ExecutionTrackingSection";
import { RecordSetAsideForm } from "./RecordSetAsideForm";
import { RecordOwnerPayoutForm } from "./RecordOwnerPayoutForm";
import { OwnerPayoutHistorySection } from "./owner-draw/OwnerPayoutHistorySection";
import { findCurrentWeekTransactions } from "./owner-draw/ownerWeekStatus";
import { BusinessHealthContentSkeleton } from "../_components/AdminPageSkeletons";
import { RecordCashSnapshotForm } from "./_components/RecordCashSnapshotForm";
import { BusinessHealthHeroCard } from "./_components/BusinessHealthHeroCard";
import { BusinessHealthSetupStrip } from "./_components/BusinessHealthSetupStrip";

type BusinessHealthPanelKind = ExecutionPanelKind | "snapshot" | null;

function toNum(value: string): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export default function BusinessHealthPageContent() {
  const weekBounds = useMemo(() => getCurrentWeekBounds(), []);
  const [reloadToken, setReloadToken] = useState(0);
  const [panel, setPanel] = useState<BusinessHealthPanelKind>(null);
  const [panelRemaining, setPanelRemaining] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activity, setActivity] = useState<Awaited<
    ReturnType<typeof getOwnerActivityPage>
  > | null>(null);
  const [weeklyPayout, setWeeklyPayout] = useState<OwnerWeeklyPayoutDTO | null>(
    null,
  );
  const [allocations, setAllocations] = useState<PeriodAllocationsDTO | null>(
    null,
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [page, payout, allocationData] = await Promise.all([
        getOwnerActivityPage(50, true),
        getOwnerSelfPayWeeklyPayout(weekBounds.startStr),
        getPeriodAllocations(weekBounds.startStr),
      ]);
      setActivity(page);
      setWeeklyPayout(payout);
      setAllocations(allocationData);
    } catch (e) {
      setActivity(null);
      setWeeklyPayout(null);
      setAllocations(null);
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [weekBounds.startStr]);

  useEffect(() => {
    void load();
  }, [load, reloadToken]);

  const currentWeek = useMemo(() => {
    if (!activity) {
      return {
        active: null,
        voided: null,
        paidThisPeriod: 0,
        sourceContext: null as OwnerPayoutSourceContextDTO | null,
      };
    }
    const { active, voided } = findCurrentWeekTransactions(
      activity.transactions,
      weekBounds.startStr,
    );
    const weekTx = activity.transactions.find(
      (tx) => tx.weekStartDate === weekBounds.startStr,
    );
    return {
      active,
      voided,
      paidThisPeriod: active && !active.voidedAt ? toNum(active.amount) : 0,
      sourceContext: weekTx?.sourceContext ?? null,
    };
  }, [activity, weekBounds.startStr]);

  const bumpReload = useCallback(() => {
    setReloadToken((t) => t + 1);
  }, []);

  const currentPeriodStatus: OwnerWeekStatus | null = useMemo(() => {
    if (!weeklyPayout) return null;
    const allowed = toNum(weeklyPayout.allowedPayoutForPeriod);
    const paid =
      currentWeek.active && !currentWeek.active.voidedAt
        ? toNum(currentWeek.active.amount)
        : toNum(weeklyPayout.ownerPaidThisPeriod);
    return deriveOwnerWeekStatus({
      remainingAmount: toNum(weeklyPayout.remainingAvailablePayout),
      ownerPaidThisPeriod: paid,
      allowedPayoutForPeriod: allowed,
      hasActivePayout:
        currentWeek.active != null && !currentWeek.active.voidedAt,
      hasVoidedThisWeek: currentWeek.voided != null,
    });
  }, [weeklyPayout, currentWeek]);

  const openExecutionPanel = useCallback(
    (kind: ExecutionPanelKind, remaining: number) => {
      setPanelRemaining(remaining);
      setPanel(kind);
    },
    [],
  );

  const openSnapshotPanel = useCallback(() => {
    setPanel("snapshot");
  }, []);

  const panelTitle =
    panel === "tax"
      ? WORKFLOW_BH_RECORD_TAX_PANEL_TITLE
      : panel === "reinvest"
        ? WORKFLOW_BH_RECORD_REINVEST_PANEL_TITLE
        : panel === "owner"
          ? WORKFLOW_BH_RECORD_OWNER_PAYOUT_PANEL_TITLE
          : panel === "snapshot"
            ? WORKFLOW_BH_SNAPSHOT_PANEL_TITLE
            : "";

  const handleRecorded = useCallback(() => {
    dispatchWorkspaceInvalidate();
    setPanel(null);
    bumpReload();
  }, [bumpReload]);

  if (loading) {
    return (
      <AdminWorkspacePageLayout
        containerTier="full"
        pageHeader={WORKSPACE_TOP_LEVEL_PAGE_HEADERS.businessHealth}
      >
        <BusinessHealthContentSkeleton />
      </AdminWorkspacePageLayout>
    );
  }

  if (error != null || activity == null) {
    return (
      <AdminWorkspacePageLayout
        containerTier="full"
        pageHeader={WORKSPACE_TOP_LEVEL_PAGE_HEADERS.businessHealth}
      >
        <WorkspaceInlineError
          title="Could not load business health"
          message="Check your connection and retry."
          onRetry={() => void load()}
        >
          <p className="mt-1 text-xs text-amber-900">{error}</p>
        </WorkspaceInlineError>
      </AdminWorkspacePageLayout>
    );
  }

  return (
    <WorkspacePageWithRightPanel
      open={panel != null}
      onClose={() => setPanel(null)}
      title={panelTitle}
      panelSubtitle={weekBounds.labelLong}
      panel={
        panel === "tax" ? (
          <RecordSetAsideForm
            weekStartDate={weekBounds.startStr}
            allocationType="TAX_SET_ASIDE"
            remainingAmount={panelRemaining}
            onSuccess={handleRecorded}
          />
        ) : panel === "reinvest" ? (
          <RecordSetAsideForm
            weekStartDate={weekBounds.startStr}
            allocationType="REINVESTMENT_SET_ASIDE"
            remainingAmount={panelRemaining}
            onSuccess={handleRecorded}
          />
        ) : panel === "owner" ? (
          <RecordOwnerPayoutForm
            weekStartDate={weekBounds.startStr}
            weekEndDate={weekBounds.endStr}
            remainingAmount={panelRemaining}
            onSuccess={handleRecorded}
          />
        ) : panel === "snapshot" ? (
          <RecordCashSnapshotForm onSuccess={handleRecorded} />
        ) : null
      }
    >
      <AdminWorkspacePageLayout
        containerTier="full"
        pageHeader={WORKSPACE_TOP_LEVEL_PAGE_HEADERS.businessHealth}
      >
        <div className="space-y-7 md:space-y-8">
          <BusinessHealthHeroCard
            weekBounds={weekBounds}
            reloadToken={reloadToken}
            onRequestSnapshotPanel={openSnapshotPanel}
          />

          {weeklyPayout != null && weeklyPayout.completedShowCount === 0 ? (
            <BusinessHealthSetupStrip
              onRequestSnapshotPanel={openSnapshotPanel}
            />
          ) : null}

          <ExecutionTrackingSection
            weekStartYmd={weekBounds.startStr}
            weekEndYmd={weekBounds.endStr}
            reloadToken={reloadToken}
            weeklyPayout={weeklyPayout}
            allocations={allocations}
            panel={panel === "snapshot" ? null : panel}
            onOpenPanel={openExecutionPanel}
            hasActiveOwnerPayout={
              currentWeek.active != null && !currentWeek.active.voidedAt
            }
            onPayoutChanged={bumpReload}
          />

          <OwnerPayoutHistorySection
            transactions={activity.transactions}
            currentWeekStartStr={weekBounds.startStr}
            currentPeriodTransaction={currentWeek.active ?? currentWeek.voided}
            currentPeriodStatus={currentPeriodStatus}
          />
        </div>
      </AdminWorkspacePageLayout>
    </WorkspacePageWithRightPanel>
  );
}
