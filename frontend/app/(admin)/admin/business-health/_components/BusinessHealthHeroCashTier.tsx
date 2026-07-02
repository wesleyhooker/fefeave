"use client";

import type { ReactNode } from "react";
import {
  ArrowTrendingDownIcon,
  ArrowTrendingUpIcon,
  CalendarDaysIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import { formatCurrency, formatDate } from "@/lib/format";
import { WorkspaceIconWell } from "@/app/(admin)/admin/_components/workspace/WorkspaceIconWell";
import {
  workspaceActionIconSm,
  workspaceListPrimaryMoneyAmountClass,
  workspaceMoneyMuted,
  workspaceMoneyTabular,
} from "@/app/(admin)/admin/_components/workspaceUi";
import {
  WORKFLOW_BH_CASH_FLOW_HEADING,
  WORKFLOW_BH_ESTIMATED_CASH_LABEL,
  WORKFLOW_BH_LAST_CASH_CHECK_IN_LABEL,
  WORKFLOW_BH_MONEY_IN_LABEL,
  WORKFLOW_BH_MONEY_OUT_LABEL,
  WORKFLOW_BH_SNAPSHOT_UNAVAILABLE,
  WORKFLOW_BH_UPDATE_SNAPSHOT,
} from "@/app/(admin)/admin/_lib/adminWorkflowCopy";
import type { FinancialRecommendationsDTO } from "@/src/lib/api/financial-recommendations";
import type { RecommendationConfidence } from "@/src/lib/api/financial-recommendations";
import { estimatedCashSubtext } from "../_lib/businessHealthHeroModel";
import {
  BH_HERO_CASH_GRID,
  BH_HERO_CASH_TIER,
  BH_HERO_ESTIMATED_CASH,
  BH_HERO_PROOF_COLUMN,
  BH_HERO_PROOF_HEADING,
} from "../_lib/businessHealthHeroLayout";

function toNum(value: string | null | undefined): number {
  if (value == null) return 0;
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

const FIELD_LABEL =
  "text-[11px] font-semibold uppercase tracking-wider text-stone-500";

const FLOW_ICON_WELL_CLASS = "!h-10 !w-10 sm:!h-10 sm:!w-10";

const FLOW_ICON_WELL_OUTFLOW = [
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
  "bg-red-50 text-red-700 ring-1 ring-red-100",
].join(" ");

const FLOW_CONNECTOR_ALIGN = "self-start pt-5";

const SNAPSHOT_BUTTON =
  "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-admin-inkMuted transition-colors hover:bg-admin-mutedStrip/90 hover:text-stone-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-400/55 [&_svg]:text-admin-inkMuted/85 hover:[&_svg]:text-stone-700";

function confidenceDotClass(confidence: RecommendationConfidence): string {
  if (confidence === "HIGH") return "bg-emerald-500";
  if (confidence === "MEDIUM") return "bg-amber-500";
  if (confidence === "LOW") return "bg-stone-400";
  return "bg-stone-300";
}

function CashProofFlowConnector({
  orientation,
}: {
  orientation: "horizontal" | "vertical";
}) {
  if (orientation === "vertical") {
    return (
      <div className="flex items-center py-1 pl-5 md:hidden" aria-hidden>
        <div className="flex flex-col items-center gap-0.5">
          <div className="h-2 w-px bg-stone-300" />
          <ChevronDownIcon className="h-4 w-4 text-stone-400" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`hidden min-w-[1rem] flex-1 ${FLOW_CONNECTOR_ALIGN} md:flex md:items-center`}
      aria-hidden
    >
      <div className="flex w-full min-w-0 items-center">
        <div className="h-0.5 min-w-[0.5rem] flex-1 bg-stone-300" />
        <ChevronRightIcon className="h-4 w-4 shrink-0 text-stone-400" />
      </div>
    </div>
  );
}

function CashProofFlowItem({
  icon,
  label,
  value,
  valueClassName,
  stacked = false,
  className = "",
}: {
  icon: ReactNode;
  label: string;
  value: string;
  valueClassName: string;
  stacked?: boolean;
  className?: string;
}) {
  if (stacked) {
    return (
      <div className={`flex min-w-0 items-start gap-3 ${className}`.trim()}>
        <div className="shrink-0">{icon}</div>
        <div className="min-w-0 pt-1">
          <p className="text-xs font-medium text-stone-600">{label}</p>
          <p
            className={`mt-0.5 text-sm font-semibold leading-snug tabular-nums ${valueClassName}`}
          >
            {value}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 basis-auto flex-col gap-2 ${className}`.trim()}
    >
      <div className="shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-stone-600">{label}</p>
        <p
          className={`mt-0.5 text-sm font-semibold leading-snug tabular-nums md:text-base ${valueClassName}`}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

function UpdateSnapshotButton({
  onClick,
  className = "",
}: {
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={`${SNAPSHOT_BUTTON} ${className}`.trim()}
      onClick={onClick}
    >
      <CalendarDaysIcon className={workspaceActionIconSm} aria-hidden />
      {WORKFLOW_BH_UPDATE_SNAPSHOT}
    </button>
  );
}

export function BusinessHealthHeroCashTier({
  rec,
  onRequestSnapshotPanel,
}: {
  rec: FinancialRecommendationsDTO;
  onRequestSnapshotPanel?: () => void;
}) {
  const available = rec.available === true;
  const openSnapshotPanel = () => onRequestSnapshotPanel?.();
  const estimatedCash = available ? toNum(rec.current_cash) : null;

  const lastCheckInIcon = (
    <WorkspaceIconWell variant="milestone" className={FLOW_ICON_WELL_CLASS}>
      <CalendarDaysIcon className="h-4 w-4" />
    </WorkspaceIconWell>
  );

  const moneyInIcon = (
    <WorkspaceIconWell variant="success" className={FLOW_ICON_WELL_CLASS}>
      <ArrowTrendingUpIcon className="h-4 w-4" />
    </WorkspaceIconWell>
  );

  const moneyOutIcon = (
    <span className={FLOW_ICON_WELL_OUTFLOW} aria-hidden>
      <ArrowTrendingDownIcon className="h-4 w-4" />
    </span>
  );

  const lastCheckInValue =
    rec.snapshot_date != null
      ? `${formatCurrency(toNum(rec.snapshot_amount))} · ${formatDate(rec.snapshot_date)}`
      : "—";

  return (
    <div
      id="cash-check-in"
      className={BH_HERO_CASH_TIER}
      aria-label="Estimated cash and check-in details"
    >
      {!available ? (
        <div className="space-y-4">
          <p className="text-sm text-stone-600">
            {WORKFLOW_BH_SNAPSHOT_UNAVAILABLE}
          </p>
          <UpdateSnapshotButton onClick={openSnapshotPanel} />
        </div>
      ) : (
        <div className={BH_HERO_CASH_GRID}>
          <div className={BH_HERO_ESTIMATED_CASH}>
            <div className="flex items-center gap-2">
              <p className={FIELD_LABEL}>{WORKFLOW_BH_ESTIMATED_CASH_LABEL}</p>
              <ShieldCheckIcon
                className="h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden
              />
            </div>
            <p
              className={`mt-3 text-[1.75rem] font-semibold leading-none tracking-tight sm:text-[2rem] ${
                estimatedCash != null
                  ? workspaceListPrimaryMoneyAmountClass(estimatedCash)
                  : workspaceMoneyMuted
              }`}
            >
              {estimatedCash != null ? (
                formatCurrency(estimatedCash)
              ) : (
                <span className={workspaceMoneyMuted}>—</span>
              )}
            </p>
            <p className="mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-stone-600">
              <span
                className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${confidenceDotClass(rec.confidence)}`}
                aria-hidden
              />
              <span>
                {estimatedCashSubtext(
                  rec.available,
                  rec.confidence,
                  rec.snapshot_date,
                )}
              </span>
            </p>
            <UpdateSnapshotButton
              onClick={openSnapshotPanel}
              className="mt-2.5"
            />
            {rec.freshness_reminder ? (
              <p className="mt-2 text-sm leading-snug text-amber-900">
                {rec.freshness_reminder}
              </p>
            ) : null}
          </div>

          <div className={BH_HERO_PROOF_COLUMN}>
            <h3 className={BH_HERO_PROOF_HEADING}>
              {WORKFLOW_BH_CASH_FLOW_HEADING}
            </h3>

            <div className="mt-4 hidden w-full items-start md:flex">
              <CashProofFlowItem
                className="max-w-[9.5rem]"
                icon={lastCheckInIcon}
                label={WORKFLOW_BH_LAST_CASH_CHECK_IN_LABEL}
                value={lastCheckInValue}
                valueClassName={`text-stone-900 ${workspaceMoneyTabular}`}
              />
              <CashProofFlowConnector orientation="horizontal" />
              <CashProofFlowItem
                className="max-w-[6.5rem]"
                icon={moneyInIcon}
                label={WORKFLOW_BH_MONEY_IN_LABEL}
                value={`+${formatCurrency(toNum(rec.total_inflows_since_snapshot))}`}
                valueClassName={`text-emerald-800 ${workspaceMoneyTabular}`}
              />
              <CashProofFlowConnector orientation="horizontal" />
              <CashProofFlowItem
                className="max-w-[6.5rem]"
                icon={moneyOutIcon}
                label={WORKFLOW_BH_MONEY_OUT_LABEL}
                value={`−${formatCurrency(toNum(rec.total_outflows_since_snapshot))}`}
                valueClassName={`text-red-800 ${workspaceMoneyTabular}`}
              />
            </div>

            <div className="mt-4 flex flex-col md:hidden">
              <CashProofFlowItem
                icon={lastCheckInIcon}
                label={WORKFLOW_BH_LAST_CASH_CHECK_IN_LABEL}
                value={lastCheckInValue}
                valueClassName={`text-stone-900 ${workspaceMoneyTabular}`}
                stacked
              />
              <CashProofFlowConnector orientation="vertical" />
              <CashProofFlowItem
                icon={moneyInIcon}
                label={WORKFLOW_BH_MONEY_IN_LABEL}
                value={`+${formatCurrency(toNum(rec.total_inflows_since_snapshot))}`}
                valueClassName={`text-emerald-800 ${workspaceMoneyTabular}`}
                stacked
              />
              <CashProofFlowConnector orientation="vertical" />
              <CashProofFlowItem
                icon={moneyOutIcon}
                label={WORKFLOW_BH_MONEY_OUT_LABEL}
                value={`−${formatCurrency(toNum(rec.total_outflows_since_snapshot))}`}
                valueClassName={`text-red-800 ${workspaceMoneyTabular}`}
                stacked
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
