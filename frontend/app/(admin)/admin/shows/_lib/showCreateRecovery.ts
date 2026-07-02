import { showFinancialsRecoveryHref } from '@/app/(admin)/admin/_lib/showRoutes';

/** Recovery navigation when show exists but initial financials write failed. */
export function showCreateFinancialsRecoveryTarget(showId: string): string {
  return showFinancialsRecoveryHref(showId);
}
