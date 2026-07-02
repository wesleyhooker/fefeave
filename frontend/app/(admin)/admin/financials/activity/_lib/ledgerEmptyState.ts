import type { FinancialActivityStatsResponse } from '@/src/lib/api/financial-activity';

export function isLedgerTrueEmpty(
  stats: FinancialActivityStatsResponse | null,
): boolean {
  return stats != null && stats.total_events === 0;
}

export function isLedgerFilterEmpty(input: {
  stats: FinancialActivityStatsResponse | null;
  eventCount: number;
}): boolean {
  return (
    input.stats != null &&
    input.stats.total_events > 0 &&
    input.eventCount === 0
  );
}

export type LedgerEmptyStateKind = 'true-empty' | 'filter-empty' | null;

export function resolveLedgerEmptyStateKind(input: {
  stats: FinancialActivityStatsResponse | null;
  eventCount: number;
  loading: boolean;
}): LedgerEmptyStateKind {
  if (input.loading || input.stats == null || input.eventCount > 0) {
    return null;
  }
  if (isLedgerTrueEmpty(input.stats)) {
    return 'true-empty';
  }
  if (isLedgerFilterEmpty(input)) {
    return 'filter-empty';
  }
  return null;
}
