'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAdminWorkspaceData } from '@/app/(admin)/admin/_components/AdminWorkspaceDataProvider';
import type { OwnerWeeklyPayoutDTO } from '@/src/lib/api/ownerSelfPay';
import type { PeriodAllocationsDTO } from '@/src/lib/api/strategyAllocations';

export function usePeriodPlan(
  weekStart: string,
  reloadToken = 0,
  enabled = true,
) {
  const { getPeriodPlan } = useAdminWorkspaceData();
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);
  const [payout, setPayout] = useState<OwnerWeeklyPayoutDTO | null>(null);
  const [allocations, setAllocations] = useState<PeriodAllocationsDTO | null>(
    null,
  );

  const load = useCallback(
    async (force = false) => {
      if (!enabled) return;
      setLoading(true);
      setError(null);
      try {
        const plan = await getPeriodPlan(weekStart, force);
        setPayout(plan.payout);
        setAllocations(plan.allocations);
      } catch (e) {
        setPayout(null);
        setAllocations(null);
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    },
    [enabled, getPeriodPlan, weekStart],
  );

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    void load(reloadToken > 0);
  }, [enabled, load, reloadToken]);

  return { loading, error, payout, allocations, reload: load };
}
