import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { OwnerWeeklyPayoutDTO } from '@/src/lib/api/ownerSelfPay';
import {
  closedShowProfitSubtext,
  computeExecutionRemainders,
  countExecutionPriorities,
  estimatedCashSubtext,
  remainingToExecuteSubtext,
} from './businessHealthHeroModel';

test('hero KPI helpers format subtext from server-backed remainders', () => {
  const payout = {
    taxReserve: '360',
    reinvestmentReserve: '420',
    allowedPayoutForPeriod: '420',
    ownerPaidThisPeriod: '250',
  } as OwnerWeeklyPayoutDTO;

  const remainders = computeExecutionRemainders(payout, 0, 0);
  assert.equal(remainders.totalRemaining, 950);
  assert.equal(countExecutionPriorities(360, 420, 170), 3);
  assert.equal(closedShowProfitSubtext(1), 'From 1 closed show');
  assert.equal(remainingToExecuteSubtext(3), 'Across 3 priorities');
});

test('estimatedCashSubtext combines confidence and last checked date', () => {
  assert.equal(
    estimatedCashSubtext(false, 'HIGH', '2026-06-21'),
    'Add a snapshot',
  );
  assert.match(
    estimatedCashSubtext(true, 'HIGH', '2026-06-21'),
    /^High confidence · Last checked Jun 2[01], 2026$/,
  );
  assert.equal(estimatedCashSubtext(true, 'MEDIUM', null), 'Medium confidence');
});
