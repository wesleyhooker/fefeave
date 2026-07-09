import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ShowViewModel } from '@/src/lib/api/shows';
import {
  collectInitialProfitScopeIds,
  collectPastProfitScopeIds,
} from './showsProfitScope';

function show(id: string, date: string): ShowViewModel {
  return {
    id,
    name: `Show ${id}`,
    date,
    platform: 'WHATNOT',
    status: 'ACTIVE',
  };
}

test('collectInitialProfitScopeIds includes current, future, and unscheduled only', () => {
  const ids = collectInitialProfitScopeIds({
    currentShows: [show('c1', '2026-07-07')],
    futureBlocks: [
      {
        startStr: '2026-07-14',
        bounds: {
          startStr: '2026-07-14',
          endStr: '2026-07-20',
          labelLong: 'Jul 14 – Jul 20',
          labelCompact: 'Jul 14–20',
        },
        shows: [show('f1', '2026-07-15')],
      },
    ],
    unscheduled: [show('u1', '')],
  });

  assert.deepEqual(ids.sort(), ['c1', 'f1', 'u1'].sort());
});

test('collectPastProfitScopeIds returns past block show ids', () => {
  const ids = collectPastProfitScopeIds([
    {
      startStr: '2026-06-30',
      bounds: {
        startStr: '2026-06-30',
        endStr: '2026-07-06',
        labelLong: 'Jun 30 – Jul 6',
        labelCompact: 'Jun 30–Jul 6',
      },
      shows: [show('p1', '2026-07-01'), show('p2', '2026-07-02')],
    },
  ]);

  assert.deepEqual(ids.sort(), ['p1', 'p2'].sort());
});
