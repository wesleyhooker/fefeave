"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CircleStackIcon,
  InformationCircleIcon,
  AdjustmentsHorizontalIcon,
  ShoppingBagIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { formatCurrency } from "@/lib/format";
import {
  WorkspaceCard,
  WorkspaceCardBody,
  WorkspaceCardHeader,
} from "@/app/(admin)/admin/_components/WorkspaceCard";
import { WorkspaceConfirmDialog } from "@/app/(admin)/admin/_components/WorkspaceConfirmDialog";
import { WorkspaceInlineError } from "@/app/(admin)/admin/_components/WorkspaceInlineError";
import { WorkspaceSidePanelTrigger } from "@/app/(admin)/admin/_components/WorkspaceSidePanelTrigger";
import {
  BUSINESS_HEALTH_HREF,
  SETTINGS_FINANCIAL_HREF,
  SHOWS_HREF,
} from "@/app/(admin)/admin/_lib/adminSidebarNav";
import {
  WORKFLOW_BH_COL_ACTION,
  WORKFLOW_BH_COL_PLAN_ITEM,
  WORKFLOW_BH_COL_RECORDED,
  WORKFLOW_BH_COL_REMAINING,
  WORKFLOW_BH_COL_TARGET,
  WORKFLOW_BH_THIS_PERIOD_PLAN_HEADING,
  WORKFLOW_BH_PERIOD_PLAN_NO_TARGETS_NOTE,
  WORKFLOW_BH_EXECUTION_UNAVAILABLE,
  WORKFLOW_BH_SET_ASIDE_ENTRIES_EMPTY,
  WORKFLOW_BH_HERO_ADJUST_PLAN,
  WORKFLOW_BH_RECORD_PLAN_ITEM,
  WORKFLOW_BH_ROW_OWNER_PAYOUT,
  WORKFLOW_BH_ROW_OWNER_PAYOUT_SUBTITLE,
  WORKFLOW_BH_ROW_REINVESTMENT,
  WORKFLOW_BH_ROW_REINVESTMENT_SUBTITLE,
  WORKFLOW_BH_ROW_TAX_SET_ASIDE,
  WORKFLOW_BH_ROW_TAX_SET_ASIDE_SUBTITLE,
  WORKFLOW_BH_SET_ASIDE_ENTRIES_VOID_HINT,
  WORKFLOW_BH_VIEW_LEDGER_ROW,
  WORKFLOW_BH_VIEW_SET_ASIDE_ENTRIES,
  WORKFLOW_BH_VOID_OWNER_PAYOUT_CONFIRM,
  WORKFLOW_BH_VOID_OWNER_PAYOUT_DIALOG_DESC,
  WORKFLOW_BH_VOID_OWNER_PAYOUT_DIALOG_TITLE,
  WORKFLOW_BH_VOID_OWNER_PAYOUT_ERROR_TITLE,
  WORKFLOW_BH_VOID_OWNER_PAYOUT_LABEL,
  WORKFLOW_OWNER_USING_STRATEGY_PREFIX,
  WORKFLOW_OWNER_USING_STRATEGY_SUFFIX,
} from "@/app/(admin)/admin/_lib/adminWorkflowCopy";
import { strategyDisplayLabel } from "@/app/(admin)/admin/business-health/owner-draw/useOwnerFinancialStrategy";
import { ownerPayoutLedgerHref } from "@/app/(admin)/admin/business-health/owner-draw/ownerLedgerLinks";
import { BusinessHealthExecutionSectionSkeleton } from "@/app/(admin)/admin/_components/AdminPageSkeletons";
import { PeriodPlanWaterfall } from "./PeriodPlanWaterfall";
import { WORKSPACE_ICON_WELL_SHELL } from "@/app/(admin)/admin/_lib/workspaceDesignTokens";
import {
  workspaceActionIconMd,
  workspaceActionSecondaryMd,
  workspaceMoneyTabular,
  workspaceShowsTableStatusDotClosed,
  workspaceShowsTableStatusDotOpen,
  workspaceShowsTableStatusDotOther,
  workspaceShowsTableStatusLabelClosed,
  workspaceShowsTableStatusLabelOpen,
  workspaceShowsTableStatusLabelOther,
  workspaceTableCellMeta,
} from "@/app/(admin)/admin/_components/workspaceUi";
import {
  getOwnerSelfPayWeeklyPayout,
  voidOwnerSelfPayWeek,
  type OwnerWeeklyPayoutDTO,
} from "@/src/lib/api/ownerSelfPay";
import { getPeriodAllocations } from "@/src/lib/api/strategyAllocations";
import {
  reinvestmentSetAsideLedgerHref,
  taxSetAsideLedgerHref,
} from "./executionLedgerLinks";
import {
  computeExecutionRemaining,
  deriveExecutionRowStatus,
  executionRowStatusLabel,
  toMoneyNum,
  type ExecutionRowKind,
  type ExecutionRowStatus,
} from "./executionTracking";
import { SetAsideEntriesPanel } from "./SetAsideEntriesPanel";

type ExecutionRowId = "tax" | "reinvest" | "owner";

type ExecutionRow = {
  id: ExecutionRowId;
  label: string;
  subtitle: string;
  kind: ExecutionRowKind;
  target: number;
  recorded: number;
  remaining: number;
  status: ExecutionRowStatus;
  statusLabel: string;
  recordedHref: string | null;
  historyHref: string | null;
  emphasize?: boolean;
  action: ReactNode;
};

export type ExecutionPanelKind = "tax" | "reinvest" | "owner";

const PLAN_ROW_ICON_WELL: Record<ExecutionRowId, string> = {
  tax: [WORKSPACE_ICON_WELL_SHELL, "bg-rose-100 text-rose-700"].join(" "),
  reinvest: [WORKSPACE_ICON_WELL_SHELL, "bg-emerald-100 text-emerald-700"].join(
    " ",
  ),
  owner: [WORKSPACE_ICON_WELL_SHELL, "bg-amber-100 text-amber-800"].join(" "),
};

const PLAN_ROW_PROGRESS_FILL: Record<ExecutionRowId, string> = {
  tax: "bg-rose-400/90",
  reinvest: "bg-emerald-500/85",
  owner: "bg-amber-500/85",
};

const PLAN_ROW_STATUS_DOT = "h-1.5 w-1.5 shrink-0 rounded-full";
const PLAN_ROW_STATUS_ROW = "mt-1.5 inline-flex items-center gap-1.5";
const PLAN_ROW_STATUS_LABEL = "text-[11px] font-medium leading-none sm:text-xs";
/** Fixed width so progress tracks align across rows (reinvestment row reference). */
const PLAN_ROW_PROGRESS_WIDTH = "w-[12rem]";

function executionProgressPercent(
  recorded: number,
  target: number,
): number | null {
  if (target <= 0) return null;
  return Math.min(100, Math.round((recorded / target) * 100));
}

function PlanRowIcon({ rowId }: { rowId: ExecutionRowId }) {
  const iconClass = "h-5 w-5";
  if (rowId === "tax") {
    return <CircleStackIcon className={iconClass} aria-hidden />;
  }
  if (rowId === "reinvest") {
    return <ShoppingBagIcon className={iconClass} aria-hidden />;
  }
  return <UserIcon className={iconClass} aria-hidden />;
}

function PlanRowStatusDot({
  status,
  label,
}: {
  status: ExecutionRowStatus;
  label: string;
}) {
  let dotClass: string;
  let labelClass: string;

  switch (status) {
    case "complete":
      dotClass = workspaceShowsTableStatusDotClosed;
      labelClass = workspaceShowsTableStatusLabelClosed;
      break;
    case "partial":
      dotClass = workspaceShowsTableStatusDotOpen;
      labelClass = workspaceShowsTableStatusLabelOpen;
      break;
    case "no_target":
      dotClass = workspaceShowsTableStatusDotOther;
      labelClass = "text-stone-500";
      break;
    case "not_started":
    default:
      dotClass = workspaceShowsTableStatusDotOther;
      labelClass = workspaceShowsTableStatusLabelOther;
      break;
  }

  return (
    <span className={PLAN_ROW_STATUS_ROW}>
      <span
        className={`${PLAN_ROW_STATUS_DOT} ${dotClass} translate-y-px`}
        aria-hidden
      />
      <span className={`${PLAN_ROW_STATUS_LABEL} ${labelClass}`}>{label}</span>
    </span>
  );
}

function PlanRowProgress({
  label,
  recorded,
  target,
  rowId,
}: {
  label: string;
  recorded: number;
  target: number;
  rowId: ExecutionRowId;
}) {
  const percent = executionProgressPercent(recorded, target);

  if (percent == null) {
    return null;
  }

  return (
    <div className={`mt-2 shrink-0 ${PLAN_ROW_PROGRESS_WIDTH}`}>
      <div className="flex items-center gap-2">
        <div
          className="h-1 min-h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-stone-200/70"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${label} progress, ${percent} percent`}
        >
          <div
            className={`h-full rounded-full transition-[width] duration-300 ${PLAN_ROW_PROGRESS_FILL[rowId]}`}
            style={{ width: `${percent}%` }}
          />
        </div>
        <span className="shrink-0 text-[11px] font-medium tabular-nums text-stone-500">
          {percent}%
        </span>
      </div>
    </div>
  );
}

function PlanRowIdentity({
  label,
  subtitle,
  rowId,
  status,
  statusLabel,
  recorded,
  target,
}: {
  label: string;
  subtitle: string;
  rowId: ExecutionRowId;
  status: ExecutionRowStatus;
  statusLabel: string;
  recorded: number;
  target: number;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <span className={`shrink-0 ${PLAN_ROW_ICON_WELL[rowId]}`} aria-hidden>
        <PlanRowIcon rowId={rowId} />
      </span>
      <div className="min-w-0">
        <p className="font-semibold text-stone-900">{label}</p>
        <p className="mt-0.5 text-xs leading-snug text-stone-500">{subtitle}</p>
        <PlanRowStatusDot status={status} label={statusLabel} />
        <PlanRowProgress
          label={label}
          recorded={recorded}
          target={target}
          rowId={rowId}
        />
      </div>
    </div>
  );
}

function ExecutionRecordedCell({ row }: { row: ExecutionRow }) {
  return (
    <>
      {row.recordedHref ? (
        <Link
          href={row.recordedHref}
          className="underline-offset-2 hover:text-stone-900 hover:underline"
        >
          {formatCurrency(row.recorded)}
        </Link>
      ) : (
        formatCurrency(row.recorded)
      )}
      {row.recorded > 0 && row.recordedHref ? (
        <span className={`mt-1 block ${workspaceTableCellMeta}`}>
          <Link
            href={row.recordedHref}
            className="font-medium text-stone-600 underline-offset-2 hover:text-stone-900 hover:underline"
          >
            {WORKFLOW_BH_VIEW_LEDGER_ROW}
          </Link>
        </span>
      ) : null}
    </>
  );
}

function ExecutionActionCell({ row }: { row: ExecutionRow }) {
  return (
    <div className="flex flex-col items-end gap-1.5">
      {row.action}
      {row.historyHref ? (
        <Link
          href={row.historyHref}
          className="text-xs font-medium text-stone-600 underline-offset-2 hover:text-stone-900 hover:underline"
        >
          {WORKFLOW_BH_VIEW_SET_ASIDE_ENTRIES}
        </Link>
      ) : null}
    </div>
  );
}

function ExecutionMobileCard({ row }: { row: ExecutionRow }) {
  return (
    <article
      className={`rounded-lg border border-stone-200/80 p-4 ${
        row.emphasize ? "bg-stone-50/70" : "bg-white"
      }`}
    >
      <PlanRowIdentity
        label={row.label}
        subtitle={row.subtitle}
        rowId={row.id}
        status={row.status}
        statusLabel={row.statusLabel}
        recorded={row.recorded}
        target={row.target}
      />

      <dl className="mt-4 grid grid-cols-3 gap-x-2 gap-y-3 border-t border-stone-100 pt-4">
        <div className="min-w-0">
          <dt className="text-[11px] font-medium text-stone-500">
            {WORKFLOW_BH_COL_TARGET}
          </dt>
          <dd
            className={`mt-1 text-sm font-medium leading-tight text-stone-800 ${workspaceMoneyTabular}`}
          >
            {formatCurrency(row.target)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] font-medium text-stone-500">
            {WORKFLOW_BH_COL_RECORDED}
          </dt>
          <dd
            className={`mt-1 text-sm font-medium leading-tight text-stone-800 ${workspaceMoneyTabular}`}
          >
            <ExecutionRecordedCell row={row} />
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] font-medium text-stone-500">
            {WORKFLOW_BH_COL_REMAINING}
          </dt>
          <dd
            className={`mt-1 text-sm font-semibold leading-tight text-stone-900 ${workspaceMoneyTabular}`}
          >
            {formatCurrency(row.remaining)}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex justify-end border-t border-stone-100 pt-4">
        <ExecutionActionCell row={row} />
      </div>
    </article>
  );
}

export function ExecutionTrackingSection({
  weekStartYmd,
  weekEndYmd,
  reloadToken,
  panel,
  onOpenPanel,
  hasActiveOwnerPayout,
  onPayoutChanged,
}: {
  weekStartYmd: string;
  weekEndYmd: string;
  reloadToken: number;
  panel: ExecutionPanelKind | null;
  onOpenPanel: (kind: ExecutionPanelKind, remaining: number) => void;
  hasActiveOwnerPayout: boolean;
  onPayoutChanged?: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [payout, setPayout] = useState<OwnerWeeklyPayoutDTO | null>(null);
  const [allocations, setAllocations] = useState<Awaited<
    ReturnType<typeof getPeriodAllocations>
  > | null>(null);
  const [voidOwnerOpen, setVoidOwnerOpen] = useState(false);
  const [voidingOwner, setVoidingOwner] = useState(false);
  const [voidOwnerError, setVoidOwnerError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [weeklyPayout, allocationData] = await Promise.all([
        getOwnerSelfPayWeeklyPayout(weekStartYmd),
        getPeriodAllocations(weekStartYmd),
      ]);
      setPayout(weeklyPayout);
      setAllocations(allocationData);
    } catch (e) {
      setPayout(null);
      setAllocations(null);
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [weekStartYmd]);

  useEffect(() => {
    void load();
  }, [load, reloadToken]);

  const taxRecorded = toMoneyNum(allocations?.taxSetAside.recorded);
  const reinvestRecorded = toMoneyNum(
    allocations?.reinvestmentSetAside.recorded,
  );

  const confirmVoidOwner = useCallback(async () => {
    setVoidingOwner(true);
    setVoidOwnerError(null);
    try {
      await voidOwnerSelfPayWeek(weekStartYmd);
      setVoidOwnerOpen(false);
      onPayoutChanged?.();
      await load();
    } catch (e) {
      setVoidOwnerError(e instanceof Error ? e.message : String(e));
      throw e;
    } finally {
      setVoidingOwner(false);
    }
  }, [weekStartYmd, onPayoutChanged, load]);

  const rows: ExecutionRow[] = useMemo(() => {
    if (!payout) return [];

    const ledgerWeek = { weekStart: weekStartYmd, weekEnd: weekEndYmd };
    const setAsideHistoryHref =
      allocations != null &&
      allocations.entries.some((entry) => !entry.voidedAt)
        ? `${BUSINESS_HEALTH_HREF}#execution-set-aside-entries`
        : null;

    const buildRow = (args: {
      id: ExecutionRowId;
      label: string;
      subtitle: string;
      kind: ExecutionRowKind;
      target: number;
      recorded: number;
      recordedHref: string | null;
      historyHref: string | null;
      emphasize?: boolean;
      panelKind: ExecutionPanelKind;
      recordVariant?: "default" | "primary";
      extraAction?: ReactNode;
    }): ExecutionRow => {
      const remaining = computeExecutionRemaining(args.target, args.recorded);
      const status = deriveExecutionRowStatus(
        args.target,
        args.recorded,
        remaining,
      );
      const canRecord = remaining > 0;

      return {
        id: args.id,
        label: args.label,
        subtitle: args.subtitle,
        kind: args.kind,
        target: args.target,
        recorded: args.recorded,
        remaining,
        status,
        statusLabel: executionRowStatusLabel(status, args.kind),
        recordedHref: args.recordedHref,
        historyHref: args.historyHref,
        emphasize: args.emphasize,
        action: (
          <div className="flex flex-col items-end gap-1.5">
            {canRecord ? (
              <WorkspaceSidePanelTrigger
                label={WORKFLOW_BH_RECORD_PLAN_ITEM}
                variant={args.recordVariant ?? "primary"}
                open={panel === args.panelKind}
                onClick={() => onOpenPanel(args.panelKind, remaining)}
                className="w-auto shrink-0"
              />
            ) : (
              <span className="text-right text-xs text-stone-500">
                Nothing left to record
              </span>
            )}
            {args.extraAction}
          </div>
        ),
      };
    };

    const taxTarget = toMoneyNum(payout.taxReserve);
    const reinvestTarget = toMoneyNum(payout.reinvestmentReserve);
    const ownerTarget = toMoneyNum(payout.allowedPayoutForPeriod);
    const ownerRecorded = toMoneyNum(payout.ownerPaidThisPeriod);

    return [
      buildRow({
        id: "tax",
        label: WORKFLOW_BH_ROW_TAX_SET_ASIDE,
        subtitle: WORKFLOW_BH_ROW_TAX_SET_ASIDE_SUBTITLE,
        kind: "set_aside",
        target: taxTarget,
        recorded: taxRecorded,
        recordedHref:
          taxRecorded > 0 ? taxSetAsideLedgerHref(ledgerWeek) : null,
        historyHref: setAsideHistoryHref,
        panelKind: "tax",
      }),
      buildRow({
        id: "reinvest",
        label: WORKFLOW_BH_ROW_REINVESTMENT,
        subtitle: WORKFLOW_BH_ROW_REINVESTMENT_SUBTITLE,
        kind: "set_aside",
        target: reinvestTarget,
        recorded: reinvestRecorded,
        recordedHref:
          reinvestRecorded > 0
            ? reinvestmentSetAsideLedgerHref(ledgerWeek)
            : null,
        historyHref: setAsideHistoryHref,
        panelKind: "reinvest",
      }),
      buildRow({
        id: "owner",
        label: WORKFLOW_BH_ROW_OWNER_PAYOUT,
        subtitle: WORKFLOW_BH_ROW_OWNER_PAYOUT_SUBTITLE,
        kind: "owner_payout",
        target: ownerTarget,
        recorded: ownerRecorded,
        recordedHref:
          ownerRecorded > 0 ? ownerPayoutLedgerHref(ledgerWeek) : null,
        historyHref: null,
        emphasize: true,
        panelKind: "owner",
        recordVariant: "primary",
        extraAction: hasActiveOwnerPayout ? (
          <button
            type="button"
            disabled={voidingOwner}
            onClick={() => setVoidOwnerOpen(true)}
            className="text-xs font-medium text-stone-600 underline-offset-2 hover:text-stone-900 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
          >
            {WORKFLOW_BH_VOID_OWNER_PAYOUT_LABEL}
          </button>
        ) : null,
      }),
    ];
  }, [
    payout,
    taxRecorded,
    reinvestRecorded,
    weekStartYmd,
    weekEndYmd,
    panel,
    onOpenPanel,
    hasActiveOwnerPayout,
    voidingOwner,
    allocations,
  ]);

  const hasTargets = payout != null && payout.completedShowCount > 0;
  const setAsideEntriesEmpty =
    allocations != null &&
    allocations.entries.filter((entry) => !entry.voidedAt).length === 0;

  if (loading) {
    return <BusinessHealthExecutionSectionSkeleton />;
  }

  return (
    <WorkspaceCard
      id="execution-tracking"
      aria-label={WORKFLOW_BH_THIS_PERIOD_PLAN_HEADING}
    >
      <WorkspaceCardHeader
        toolbar
        title={WORKFLOW_BH_THIS_PERIOD_PLAN_HEADING}
        subtitle={
          !loading && payout ? (
            <>
              {WORKFLOW_OWNER_USING_STRATEGY_PREFIX}{" "}
              <span className="font-medium text-stone-900">
                {strategyDisplayLabel(payout.strategyType)}
              </span>{" "}
              {WORKFLOW_OWNER_USING_STRATEGY_SUFFIX}
            </>
          ) : undefined
        }
        actions={
          !loading && payout ? (
            <Link
              href={SETTINGS_FINANCIAL_HREF}
              className={workspaceActionSecondaryMd}
            >
              <AdjustmentsHorizontalIcon
                className={workspaceActionIconMd}
                aria-hidden
              />
              {WORKFLOW_BH_HERO_ADJUST_PLAN}
            </Link>
          ) : undefined
        }
        titleClassName="text-lg font-semibold text-stone-900"
      />
      <WorkspaceCardBody className="space-y-5">
        {error ? (
          <WorkspaceInlineError
            title="Could not load this period plan"
            message={error}
            onRetry={() => void load()}
          />
        ) : !payout ? null : !hasTargets ? (
          <div className="space-y-3">
            <p className="text-sm text-stone-500">
              {WORKFLOW_BH_PERIOD_PLAN_NO_TARGETS_NOTE}
            </p>
            <p className="text-sm text-stone-600">
              {WORKFLOW_BH_EXECUTION_UNAVAILABLE}{" "}
              <Link
                href={SHOWS_HREF}
                className="font-medium text-stone-800 underline-offset-2 hover:underline"
              >
                Go to Shows
              </Link>
              .
            </p>
          </div>
        ) : (
          <>
            <div className="-mx-4 border-y border-stone-100/90 bg-admin-mutedStrip/50 px-4 py-3 sm:-mx-5 sm:px-5">
              <PeriodPlanWaterfall payoutDetail={payout} />
            </div>

            <div className="space-y-5">
              <div className="space-y-3 md:hidden">
                {rows.map((row) => (
                  <ExecutionMobileCard key={row.id} row={row} />
                ))}
              </div>

              <div className="hidden overflow-x-auto border-t border-stone-100 md:block">
                <table className="min-w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-stone-100">
                      <th
                        scope="col"
                        className="py-3 pr-4 text-xs font-semibold text-stone-500 sm:pr-5"
                      >
                        {WORKFLOW_BH_COL_PLAN_ITEM}
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3 text-xs font-semibold text-stone-500 sm:px-5"
                      >
                        {WORKFLOW_BH_COL_TARGET}
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3 text-xs font-semibold text-stone-500 sm:px-5"
                      >
                        {WORKFLOW_BH_COL_RECORDED}
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3 text-xs font-semibold text-stone-500 sm:px-5"
                      >
                        {WORKFLOW_BH_COL_REMAINING}
                      </th>
                      <th scope="col" className="px-4 py-3 text-right sm:px-5">
                        <span className="sr-only">
                          {WORKFLOW_BH_COL_ACTION}
                        </span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {rows.map((row) => (
                      <tr
                        key={row.id}
                        className={row.emphasize ? "bg-stone-50/40" : undefined}
                      >
                        <th
                          scope="row"
                          className="py-5 pr-4 align-top sm:pr-5 sm:py-6"
                        >
                          <PlanRowIdentity
                            label={row.label}
                            subtitle={row.subtitle}
                            rowId={row.id}
                            status={row.status}
                            statusLabel={row.statusLabel}
                            recorded={row.recorded}
                            target={row.target}
                          />
                        </th>
                        <td
                          className={`px-4 py-5 align-top font-medium text-stone-800 sm:px-5 sm:py-6 ${workspaceMoneyTabular}`}
                        >
                          {formatCurrency(row.target)}
                        </td>
                        <td
                          className={`px-4 py-5 align-top font-medium text-stone-800 sm:px-5 sm:py-6 ${workspaceMoneyTabular}`}
                        >
                          <ExecutionRecordedCell row={row} />
                        </td>
                        <td
                          className={`px-4 py-5 align-top font-semibold text-stone-900 sm:px-5 sm:py-6 ${workspaceMoneyTabular}`}
                        >
                          {formatCurrency(row.remaining)}
                        </td>
                        <td className="px-4 py-5 align-top text-right sm:px-5 sm:py-6">
                          <ExecutionActionCell row={row} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {allocations ? (
              <div
                id="execution-set-aside-entries"
                className="scroll-mt-24 border-t border-stone-100 pt-5"
              >
                <p className="mb-3 flex items-start gap-2 rounded-md bg-stone-50/60 px-3 py-2.5 text-xs leading-relaxed text-stone-600">
                  <InformationCircleIcon
                    className="mt-0.5 h-4 w-4 shrink-0 text-stone-400"
                    aria-hidden
                  />
                  <span>
                    {setAsideEntriesEmpty
                      ? WORKFLOW_BH_SET_ASIDE_ENTRIES_EMPTY
                      : WORKFLOW_BH_SET_ASIDE_ENTRIES_VOID_HINT}
                  </span>
                </p>
                <SetAsideEntriesPanel
                  entries={allocations.entries}
                  hideEmptyMessage={setAsideEntriesEmpty}
                  onChanged={() => void load()}
                />
              </div>
            ) : null}
          </>
        )}
      </WorkspaceCardBody>

      {voidOwnerError ? (
        <WorkspaceInlineError
          title={WORKFLOW_BH_VOID_OWNER_PAYOUT_ERROR_TITLE}
          message={voidOwnerError}
          className="mx-4 mb-4 sm:mx-5"
        />
      ) : null}

      <WorkspaceConfirmDialog
        open={voidOwnerOpen}
        onOpenChange={(open) => {
          setVoidOwnerOpen(open);
          if (!open) setVoidOwnerError(null);
        }}
        title={WORKFLOW_BH_VOID_OWNER_PAYOUT_DIALOG_TITLE}
        description={WORKFLOW_BH_VOID_OWNER_PAYOUT_DIALOG_DESC}
        confirmLabel={WORKFLOW_BH_VOID_OWNER_PAYOUT_CONFIRM}
        onConfirm={confirmVoidOwner}
        tone="stone"
        icon="↺"
      />
    </WorkspaceCard>
  );
}
