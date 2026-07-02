import { formatDate } from '@/lib/format';
import type { RecommendationConfidence } from '@/src/lib/api/financial-recommendations';
import type { OwnerWeeklyPayoutDTO } from '@/src/lib/api/ownerSelfPay';
import { strategyDisplayLabel } from '@/app/(admin)/admin/business-health/owner-draw/useOwnerFinancialStrategy';
import { computeExecutionRemaining, toMoneyNum } from '../executionTracking';

export function recommendationConfidenceLabel(
  confidence: RecommendationConfidence,
): string {
  if (confidence === 'HIGH') return 'High confidence';
  if (confidence === 'MEDIUM') return 'Medium confidence';
  if (confidence === 'LOW') return 'Low confidence';
  return 'Unavailable';
}

export function estimatedCashSubtext(
  available: boolean | undefined,
  confidence: RecommendationConfidence,
  snapshotDate: string | null | undefined,
): string {
  if (!available) return 'Add a snapshot';
  const confidenceLabel = recommendationConfidenceLabel(confidence);
  if (snapshotDate) {
    return `${confidenceLabel} · Last checked ${formatDate(snapshotDate)}`;
  }
  return confidenceLabel;
}

export function recommendationConfidenceShort(
  confidence: RecommendationConfidence,
): string {
  if (confidence === 'HIGH') return 'High';
  if (confidence === 'MEDIUM') return 'Medium';
  if (confidence === 'LOW') return 'Low';
  return '—';
}

export function closedShowProfitSubtext(count: number): string {
  if (count === 0) return 'No closed shows yet';
  return count === 1 ? 'From 1 closed show' : `From ${count} closed shows`;
}

export function remainingToExecuteSubtext(priorityCount: number): string {
  if (priorityCount === 0) return 'Plan complete';
  return priorityCount === 1
    ? 'Across 1 priority'
    : `Across ${priorityCount} priorities`;
}

export function countExecutionPriorities(
  taxRemaining: number,
  reinvestRemaining: number,
  ownerRemaining: number,
): number {
  return [taxRemaining, reinvestRemaining, ownerRemaining].filter(
    (remaining) => remaining > 0,
  ).length;
}

export function computeExecutionRemainders(
  payout: OwnerWeeklyPayoutDTO,
  taxRecorded: number,
  reinvestRecorded: number,
): {
  taxRemaining: number;
  reinvestRemaining: number;
  ownerRemaining: number;
  totalRemaining: number;
} {
  const taxTarget = toMoneyNum(payout.taxReserve);
  const reinvestTarget = toMoneyNum(payout.reinvestmentReserve);
  const ownerTarget = toMoneyNum(payout.allowedPayoutForPeriod);
  const ownerRecorded = toMoneyNum(payout.ownerPaidThisPeriod);

  const taxRemaining = computeExecutionRemaining(taxTarget, taxRecorded);
  const reinvestRemaining = computeExecutionRemaining(
    reinvestTarget,
    reinvestRecorded,
  );
  const ownerRemaining = computeExecutionRemaining(ownerTarget, ownerRecorded);

  return {
    taxRemaining,
    reinvestRemaining,
    ownerRemaining,
    totalRemaining: taxRemaining + reinvestRemaining + ownerRemaining,
  };
}

export function formatConfidenceStrategyValue(
  confidence: RecommendationConfidence,
  strategyType: string | undefined,
): string {
  return `${recommendationConfidenceShort(confidence)} · ${strategyDisplayLabel(strategyType)}`;
}
