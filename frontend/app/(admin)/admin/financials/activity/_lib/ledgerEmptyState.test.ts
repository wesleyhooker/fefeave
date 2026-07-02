import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  isLedgerFilterEmpty,
  isLedgerTrueEmpty,
  resolveLedgerEmptyStateKind,
} from './ledgerEmptyState';

const emptyStats = {
  total_events: 0,
  events_last_30_days: 0,
  events_by_category: [],
};
const populatedStats = {
  total_events: 5,
  events_last_30_days: 3,
  events_by_category: [{ category: 'SHOW', count: 2 }],
};

test('isLedgerTrueEmpty is true only when stats loaded with zero events', () => {
  assert.equal(isLedgerTrueEmpty(null), false);
  assert.equal(isLedgerTrueEmpty(emptyStats), true);
  assert.equal(isLedgerTrueEmpty(populatedStats), false);
});

test('isLedgerFilterEmpty requires events in workspace but none on page', () => {
  assert.equal(
    isLedgerFilterEmpty({ stats: populatedStats, eventCount: 0 }),
    true,
  );
  assert.equal(
    isLedgerFilterEmpty({ stats: emptyStats, eventCount: 0 }),
    false,
  );
  assert.equal(
    isLedgerFilterEmpty({ stats: populatedStats, eventCount: 2 }),
    false,
  );
});

test('resolveLedgerEmptyStateKind prefers true-empty over filter-empty', () => {
  assert.equal(
    resolveLedgerEmptyStateKind({
      stats: emptyStats,
      eventCount: 0,
      loading: false,
    }),
    'true-empty',
  );
  assert.equal(
    resolveLedgerEmptyStateKind({
      stats: populatedStats,
      eventCount: 0,
      loading: false,
    }),
    'filter-empty',
  );
  assert.equal(
    resolveLedgerEmptyStateKind({
      stats: populatedStats,
      eventCount: 1,
      loading: false,
    }),
    null,
  );
  assert.equal(
    resolveLedgerEmptyStateKind({
      stats: populatedStats,
      eventCount: 0,
      loading: true,
    }),
    null,
  );
});
