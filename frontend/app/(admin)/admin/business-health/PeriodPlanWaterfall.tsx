"use client";

import type { ReactNode } from "react";
import {
  BanknotesIcon,
  CircleStackIcon,
  DocumentTextIcon,
  ShoppingBagIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { formatCurrency } from "@/lib/format";
import {
  WORKFLOW_BH_PLAN_AFTER_TAX,
  WORKFLOW_BH_PLAN_CASH_ADJUSTED_NOTE,
  WORKFLOW_BH_PLAN_ESTIMATED_CASH_LIMIT,
  WORKFLOW_BH_PLAN_FLOW_OWNER_PAYOUT,
  WORKFLOW_BH_PLAN_FLOW_REINVEST_TARGET,
  WORKFLOW_BH_PLAN_FLOW_TAX_SET_ASIDE,
  WORKFLOW_BH_PLAN_STARTING_PROFIT,
} from "@/app/(admin)/admin/_lib/adminWorkflowCopy";
import { WORKSPACE_ICON_WELL_SHELL } from "@/app/(admin)/admin/_lib/workspaceDesignTokens";
import { workspaceMoneyTabular } from "@/app/(admin)/admin/_components/workspaceUi";
import type { OwnerWeeklyPayoutDTO } from "@/src/lib/api/ownerSelfPay";

function toNum(value: string): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

const FLOW_ICON_WELL = {
  profit: [WORKSPACE_ICON_WELL_SHELL, "bg-stone-100 text-stone-700"].join(" "),
  tax: [WORKSPACE_ICON_WELL_SHELL, "bg-rose-100 text-rose-700"].join(" "),
  afterTax: [WORKSPACE_ICON_WELL_SHELL, "bg-stone-100 text-stone-600"].join(
    " ",
  ),
  reinvest: [WORKSPACE_ICON_WELL_SHELL, "bg-emerald-100 text-emerald-700"].join(
    " ",
  ),
  owner: [WORKSPACE_ICON_WELL_SHELL, "bg-amber-100 text-amber-800"].join(" "),
} as const;

const FLOW_ICON_WELL_FINAL = [
  WORKSPACE_ICON_WELL_SHELL,
  "bg-amber-50 text-amber-900 ring-1 ring-amber-200/70",
].join(" ");

function FlowOperator({ symbol }: { symbol: "−" | "=" }) {
  return (
    <span
      className="shrink-0 px-0.5 text-sm font-medium text-stone-400 sm:px-1"
      aria-hidden
    >
      {symbol}
    </span>
  );
}

function FlowStep({
  label,
  amount,
  iconWellClass,
  icon,
  finalResult = false,
}: {
  label: string;
  amount: string;
  iconWellClass: string;
  icon: ReactNode;
  finalResult?: boolean;
}) {
  return (
    <div
      className={`flex shrink-0 flex-col items-center gap-1 text-center sm:gap-1.5 ${
        finalResult
          ? "min-w-[5.75rem] sm:min-w-[6.75rem]"
          : "min-w-[5.25rem] sm:min-w-[6.25rem]"
      }`}
    >
      <span className={iconWellClass} aria-hidden>
        {icon}
      </span>
      <span
        className={`leading-tight ${finalResult ? "text-xs font-medium text-amber-900/80" : "text-[11px] text-stone-500 sm:text-xs"}`}
      >
        {label}
      </span>
      <span
        className={`tabular-nums ${workspaceMoneyTabular} ${
          finalResult
            ? "text-base font-bold text-amber-950"
            : "text-sm font-semibold text-stone-800"
        }`}
      >
        {amount}
      </span>
    </div>
  );
}

export function PeriodPlanWaterfall({
  payoutDetail,
}: {
  payoutDetail: OwnerWeeklyPayoutDTO;
}) {
  const cashCapApplied = payoutDetail.cashCapApplied;
  const allowed = toNum(payoutDetail.allowedPayoutForPeriod);
  const cashLimit =
    payoutDetail.cashCapAvailable && payoutDetail.safeOwnerDraw != null
      ? toNum(payoutDetail.safeOwnerDraw)
      : null;

  const iconClass = "h-5 w-5";

  return (
    <div className="w-full">
      <div className="overflow-x-auto pb-0.5">
        <div className="flex min-w-max items-center justify-start gap-1 sm:gap-2">
          <FlowStep
            label={WORKFLOW_BH_PLAN_STARTING_PROFIT}
            amount={formatCurrency(toNum(payoutDetail.closedShowProfit))}
            iconWellClass={FLOW_ICON_WELL.profit}
            icon={<BanknotesIcon className={iconClass} aria-hidden />}
          />
          <FlowOperator symbol="−" />
          <FlowStep
            label={WORKFLOW_BH_PLAN_FLOW_TAX_SET_ASIDE}
            amount={formatCurrency(toNum(payoutDetail.taxReserve))}
            iconWellClass={FLOW_ICON_WELL.tax}
            icon={<CircleStackIcon className={iconClass} aria-hidden />}
          />
          <FlowOperator symbol="=" />
          <FlowStep
            label={WORKFLOW_BH_PLAN_AFTER_TAX}
            amount={formatCurrency(toNum(payoutDetail.afterTax))}
            iconWellClass={FLOW_ICON_WELL.afterTax}
            icon={<DocumentTextIcon className={iconClass} aria-hidden />}
          />
          <FlowOperator symbol="−" />
          <FlowStep
            label={WORKFLOW_BH_PLAN_FLOW_REINVEST_TARGET}
            amount={formatCurrency(toNum(payoutDetail.reinvestmentReserve))}
            iconWellClass={FLOW_ICON_WELL.reinvest}
            icon={<ShoppingBagIcon className={iconClass} aria-hidden />}
          />
          <FlowOperator symbol="=" />
          <FlowStep
            label={WORKFLOW_BH_PLAN_FLOW_OWNER_PAYOUT}
            amount={formatCurrency(allowed)}
            iconWellClass={FLOW_ICON_WELL_FINAL}
            icon={<UserIcon className={iconClass} aria-hidden />}
            finalResult
          />
        </div>
      </div>

      {cashCapApplied && cashLimit != null ? (
        <div className="mt-2.5 space-y-1 border-t border-stone-200/30 pt-2.5 text-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className="text-xs text-stone-500">
              {WORKFLOW_BH_PLAN_ESTIMATED_CASH_LIMIT}
            </span>
            <span
              className={`font-semibold tabular-nums text-stone-700 ${workspaceMoneyTabular}`}
            >
              {formatCurrency(cashLimit)}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-stone-500">
            {WORKFLOW_BH_PLAN_CASH_ADJUSTED_NOTE}
          </p>
        </div>
      ) : null}
    </div>
  );
}
