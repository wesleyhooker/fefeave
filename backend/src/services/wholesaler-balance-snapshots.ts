/**
 * Aggregate vendor outstanding balance snapshots from event-derived projections.
 *
 * **Basis:** `occurred_at` — latest non-void event per source_id recorded on or
 * before end of `as_of` (inclusive calendar day). Corrections/voids after `as_of`
 * do not change earlier snapshots.
 */
import { ValidationError } from '../utils/errors';
import type { QueryableDb } from '../read-models/db';
import { roundMoney } from './event-adjusted-cash';
import {
  formatObligationTotal,
  loadWholesalerAccounts,
  loadWholesalerObligationTotals,
  loadWholesalerObligationTotalsAsOf,
  mapAccountsToObligationTotals,
  SETTLEMENT_OBLIGATION_EVENT_TYPES,
  SETTLEMENT_VOIDED_EVENT_TYPE,
  PAYMENT_OBLIGATION_EVENT_TYPES,
  PAYMENT_VOIDED_EVENT_TYPE,
  type WholesalerObligationTotals,
} from './financial-obligation-projections';

export const BALANCE_SNAPSHOT_BASIS = 'occurred_at' as const;
export type BalanceSnapshotBasis = typeof BALANCE_SNAPSHOT_BASIS;

export const MAX_BALANCE_SNAPSHOT_DATES = 3;

const YMD_RE = /^\d{4}-\d{2}-\d{2}$/;

export type WholesalerBalanceSnapshotAggregate = {
  as_of: string;
  total_outstanding: string;
  vendors_owing_count: number;
  owed_total: string;
  paid_total: string;
};

export type WholesalerBalanceSnapshotsResponse = {
  basis: BalanceSnapshotBasis;
  snapshots: WholesalerBalanceSnapshotAggregate[];
};

export function todayYmdUtc(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** Parse comma-separated YMD list; preserves order; dedupes exact repeats. */
export function parseBalanceSnapshotDateList(
  asOfParam: string,
  todayYmd: string = todayYmdUtc()
): string[] {
  const trimmed = asOfParam.trim();
  if (!trimmed) {
    throw new ValidationError('as_of is required');
  }

  const seen = new Set<string>();
  const dates: string[] = [];
  for (const part of trimmed.split(',')) {
    const date = part.trim();
    if (!date) continue;
    if (!YMD_RE.test(date)) {
      throw new ValidationError('as_of dates must be YYYY-MM-DD');
    }
    if (date > todayYmd) {
      throw new ValidationError('as_of dates cannot be in the future');
    }
    if (seen.has(date)) continue;
    seen.add(date);
    dates.push(date);
  }

  if (dates.length === 0) {
    throw new ValidationError('as_of is required');
  }
  if (dates.length > MAX_BALANCE_SNAPSHOT_DATES) {
    throw new ValidationError(`as_of accepts at most ${MAX_BALANCE_SNAPSHOT_DATES} dates`);
  }

  return dates;
}

export function aggregateWholesalerBalanceSnapshot(
  asOf: string,
  totals: readonly WholesalerObligationTotals[]
): WholesalerBalanceSnapshotAggregate {
  let owedSum = 0;
  let paidSum = 0;
  let vendorsOwing = 0;

  for (const row of totals) {
    const owed = Number(row.owed_total) || 0;
    const paid = Number(row.paid_total) || 0;
    owedSum += owed;
    paidSum += paid;
    const balance = roundMoney(owed) - roundMoney(paid);
    if (balance > 0) {
      vendorsOwing += 1;
    }
  }

  const totalOutstanding = roundMoney(owedSum) - roundMoney(paidSum);

  return {
    as_of: asOf,
    total_outstanding: totalOutstanding.toFixed(4),
    vendors_owing_count: vendorsOwing,
    owed_total: formatObligationTotal(owedSum),
    paid_total: formatObligationTotal(paidSum),
  };
}

type SnapshotObligationEvent = {
  source_id: string;
  event_type: string;
  amount: number;
  occurred_at: Date;
  wholesaler_id: string | null;
  account_id: string | null;
};

type SnapshotPaymentEvent = {
  source_id: string;
  event_type: string;
  amount: number;
  occurred_at: Date;
  wholesaler_id: string | null;
  account_id: string | null;
  payment_date: string | null;
};

function asOfCutoffEnd(asOf: string): Date {
  const year = Number(asOf.slice(0, 4));
  const month = Number(asOf.slice(5, 7));
  const day = Number(asOf.slice(8, 10));
  return new Date(Date.UTC(year, month - 1, day + 1));
}

function pickLatestObligationsAsOf(
  events: readonly SnapshotObligationEvent[],
  asOf: string
): Array<{
  wholesaler_id: string | null;
  account_id: string | null;
  amount: string;
}> {
  const cutoff = asOfCutoffEnd(asOf);
  const latestBySource = new Map<string, SnapshotObligationEvent>();
  for (const event of events) {
    if (event.occurred_at >= cutoff) continue;
    const existing = latestBySource.get(event.source_id);
    if (
      !existing ||
      event.occurred_at > existing.occurred_at ||
      (event.occurred_at.getTime() === existing.occurred_at.getTime() &&
        event.source_id > existing.source_id)
    ) {
      latestBySource.set(event.source_id, event);
    }
  }

  const rows: Array<{
    wholesaler_id: string | null;
    account_id: string | null;
    amount: string;
  }> = [];
  for (const event of latestBySource.values()) {
    if (event.event_type === SETTLEMENT_VOIDED_EVENT_TYPE) continue;
    rows.push({
      wholesaler_id: event.wholesaler_id,
      account_id: event.account_id,
      amount: String(event.amount),
    });
  }
  return rows;
}

function pickLatestPaymentsAsOf(
  events: readonly SnapshotPaymentEvent[],
  asOf: string
): Array<{
  wholesaler_id: string | null;
  account_id: string | null;
  amount: string;
  payment_date: string | null;
}> {
  const cutoff = asOfCutoffEnd(asOf);
  const latestBySource = new Map<string, SnapshotPaymentEvent>();
  for (const event of events) {
    if (event.occurred_at >= cutoff) continue;
    const existing = latestBySource.get(event.source_id);
    if (
      !existing ||
      event.occurred_at > existing.occurred_at ||
      (event.occurred_at.getTime() === existing.occurred_at.getTime() &&
        event.source_id > existing.source_id)
    ) {
      latestBySource.set(event.source_id, event);
    }
  }

  const rows: Array<{
    wholesaler_id: string | null;
    account_id: string | null;
    amount: string;
    payment_date: string | null;
  }> = [];
  for (const event of latestBySource.values()) {
    if (event.event_type === PAYMENT_VOIDED_EVENT_TYPE) continue;
    rows.push({
      wholesaler_id: event.wholesaler_id,
      account_id: event.account_id,
      amount: String(event.amount),
      payment_date: event.payment_date,
    });
  }
  return rows;
}

async function loadObligationSnapshotEvents(db: QueryableDb): Promise<SnapshotObligationEvent[]> {
  const result = await db.query(
    `SELECT
       source_id::text AS source_id,
       event_type,
       COALESCE(amount::numeric, (payload->>'amount')::numeric, 0) AS amount,
       occurred_at,
       payload->>'wholesaler_id' AS wholesaler_id,
       payload->>'account_id' AS account_id
     FROM financial_events
     WHERE source_type = 'owed_line_item'
       AND event_type = ANY($1::text[])
     ORDER BY source_id ASC, occurred_at DESC, id DESC`,
    [SETTLEMENT_OBLIGATION_EVENT_TYPES]
  );
  return (
    result.rows as Array<{
      source_id: string;
      event_type: string;
      amount: string;
      occurred_at: Date;
      wholesaler_id: string | null;
      account_id: string | null;
    }>
  ).map((row) => ({
    source_id: row.source_id,
    event_type: row.event_type,
    amount: Number(row.amount) || 0,
    occurred_at: row.occurred_at,
    wholesaler_id: row.wholesaler_id,
    account_id: row.account_id,
  }));
}

async function loadPaymentSnapshotEvents(db: QueryableDb): Promise<SnapshotPaymentEvent[]> {
  const result = await db.query(
    `SELECT
       source_id::text AS source_id,
       event_type,
       amount::numeric AS amount,
       occurred_at,
       payload->>'wholesaler_id' AS wholesaler_id,
       payload->>'account_id' AS account_id,
       effective_date::text AS payment_date
     FROM financial_events
     WHERE source_type = 'payment'
       AND event_type = ANY($1::text[])
     ORDER BY source_id ASC, occurred_at DESC, id DESC`,
    [PAYMENT_OBLIGATION_EVENT_TYPES]
  );
  return (
    result.rows as Array<{
      source_id: string;
      event_type: string;
      amount: string;
      occurred_at: Date;
      wholesaler_id: string | null;
      account_id: string | null;
      payment_date: string | null;
    }>
  ).map((row) => ({
    source_id: row.source_id,
    event_type: row.event_type,
    amount: Number(row.amount) || 0,
    occurred_at: row.occurred_at,
    wholesaler_id: row.wholesaler_id,
    account_id: row.account_id,
    payment_date: row.payment_date,
  }));
}

export async function loadWholesalerBalanceSnapshots(
  db: QueryableDb,
  asOfDates: readonly string[]
): Promise<WholesalerBalanceSnapshotsResponse> {
  if (asOfDates.length === 0) {
    return { basis: BALANCE_SNAPSHOT_BASIS, snapshots: [] };
  }

  if (asOfDates.length === 1) {
    const totals = await loadWholesalerObligationTotalsAsOf(db, { asOf: asOfDates[0] });
    return {
      basis: BALANCE_SNAPSHOT_BASIS,
      snapshots: [aggregateWholesalerBalanceSnapshot(asOfDates[0], totals)],
    };
  }

  const [accounts, obligationEvents, paymentEvents] = await Promise.all([
    loadWholesalerAccounts(db),
    loadObligationSnapshotEvents(db),
    loadPaymentSnapshotEvents(db),
  ]);

  const snapshots: WholesalerBalanceSnapshotAggregate[] = [];
  for (const asOf of asOfDates) {
    const obligations = pickLatestObligationsAsOf(obligationEvents, asOf);
    const payments = pickLatestPaymentsAsOf(paymentEvents, asOf);
    const totals = mapAccountsToObligationTotals(accounts, obligations, payments);
    snapshots.push(aggregateWholesalerBalanceSnapshot(asOf, totals));
  }

  return {
    basis: BALANCE_SNAPSHOT_BASIS,
    snapshots,
  };
}

/** Sum of current per-vendor balances — should match today's snapshot total. */
export async function loadCurrentAggregateOutstanding(
  db: QueryableDb
): Promise<WholesalerBalanceSnapshotAggregate> {
  const totals = await loadWholesalerObligationTotals(db);
  return aggregateWholesalerBalanceSnapshot(todayYmdUtc(), totals);
}
