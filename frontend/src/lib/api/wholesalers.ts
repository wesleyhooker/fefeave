import { backendGetJson } from './backend';

export type PaySchedule = 'AD_HOC' | 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY';

export interface BackendWholesalerBalanceRow {
  wholesaler_id: string;
  name: string;
  owed_total: string;
  paid_total: string;
  balance_owed: string;
  last_payment_date?: string;
  pay_schedule?: PaySchedule;
  status?: 'ACTIVE' | 'ARCHIVED';
}

/** Closed show that contributes to current outstanding (included in balance). */
export interface ClosedShowInBalanceRow {
  show_id: string;
  show_name: string;
  show_date: string;
  owed_total: string;
}

/** Line item for ITEMIZED settlements (from settlement_lines). */
export interface BackendStatementSettlementLine {
  item_name: string;
  quantity: number;
  unit_price_cents: number;
  line_total_cents: number;
}

/** Matches backend `ledger_entry_kind` on statement entries. */
export type LedgerEntryKind = 'SHOW_OBLIGATION' | 'VENDOR_EXPENSE' | 'PAYMENT';

/** OWED rows only; payments omit. */
export type ObligationKind = 'SHOW_LINKED' | 'VENDOR_EXPENSE';

export interface BackendWholesalerStatementRow {
  type: 'OWED' | 'PAYMENT';
  date: string;
  amount: string;
  show_id?: string;
  running_balance: string;
  entry_id: string;
  calculation_method?: string;
  show_name?: string;
  lines?: BackendStatementSettlementLine[];
  ledger_entry_kind?: LedgerEntryKind;
  obligation_kind?: ObligationKind;
  /** OWED: description / note on the obligation line. */
  description?: string;
}

export interface WholesalerListRowView {
  id: string;
  name: string;
  /** Outstanding balance (liability). */
  balanceOwed: number;
  /** Lifetime total owed (from balance row). */
  totalOwed: number;
  totalPaid: number;
  pay_schedule: PaySchedule;
  /** ISO date (YYYY-MM-DD) of most recent payment, if any */
  last_payment_date?: string | null;
}

export interface StatementSettlementLineView {
  itemName: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
}

export interface WholesalerStatementRowView {
  date: string;
  type: 'OWED' | 'PAYMENT';
  /** Present when the entry is tied to a show. */
  showId?: string;
  showName: string;
  amountOwed: number | null;
  amountPaid: number | null;
  runningBalance: number;
  entryId: string;
  calculationMethod?: string;
  lines?: StatementSettlementLineView[];
  ledgerEntryKind: LedgerEntryKind;
  obligationKind?: ObligationKind;
  /** OWED: obligation description (vendor expense text, settlement label). */
  description?: string;
}

function parseAmount(value: string): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export async function fetchWholesalerBalances(): Promise<
  BackendWholesalerBalanceRow[]
> {
  return backendGetJson<BackendWholesalerBalanceRow[]>('/wholesalers/balances');
}

export async function fetchWholesalerSummary(
  id: string,
): Promise<BackendWholesalerBalanceRow> {
  return backendGetJson<BackendWholesalerBalanceRow>(
    `/wholesalers/${id}/summary`,
  );
}

export type WholesalerAttachmentBatchRow = {
  id: string;
  filename: string;
  contentType: string;
  createdAt: string;
  sourceType: 'payment' | 'vendor_charge';
  sourceId: string;
  sourceLabel: string;
  sourceDate: string;
};

export async function fetchWholesalerAttachmentsBatch(
  id: string,
  limit = 8,
): Promise<WholesalerAttachmentBatchRow[]> {
  const params = new URLSearchParams({ limit: String(limit) });
  return backendGetJson<WholesalerAttachmentBatchRow[]>(
    `/wholesalers/${id}/attachments?${params.toString()}`,
  );
}

/** Event-derived aggregate outstanding snapshots (`basis: occurred_at`). */
export interface WholesalerBalanceSnapshotAggregate {
  as_of: string;
  total_outstanding: string;
  vendors_owing_count: number;
  owed_total: string;
  paid_total: string;
}

export interface WholesalerBalanceSnapshotsResponse {
  basis: 'occurred_at';
  snapshots: WholesalerBalanceSnapshotAggregate[];
}

export async function fetchWholesalerBalanceSnapshots(
  asOfDates: string[],
): Promise<WholesalerBalanceSnapshotsResponse> {
  const asOf = [...new Set(asOfDates.filter(Boolean))].join(',');
  const params = new URLSearchParams({ as_of: asOf });
  return backendGetJson<WholesalerBalanceSnapshotsResponse>(
    `/wholesalers/balance-snapshots?${params.toString()}`,
  );
}

export async function fetchWholesalerStatement(
  id: string,
): Promise<BackendWholesalerStatementRow[]> {
  return backendGetJson<BackendWholesalerStatementRow[]>(
    `/wholesalers/${id}/statement`,
  );
}

export async function fetchClosedShowsInBalance(
  wholesalerId: string,
): Promise<ClosedShowInBalanceRow[]> {
  return backendGetJson<ClosedShowInBalanceRow[]>(
    `/wholesalers/${wholesalerId}/closed-shows-in-balance`,
  );
}

export async function updateWholesalerPaySchedule(
  id: string,
  pay_schedule: PaySchedule,
): Promise<{
  id: string;
  name: string;
  pay_schedule: string;
  updated_at: string;
}> {
  return backendGetJson(`/wholesalers/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pay_schedule }),
  });
}

export function mapBalanceRowToListView(
  row: BackendWholesalerBalanceRow,
): WholesalerListRowView {
  return {
    id: row.wholesaler_id,
    name: row.name,
    balanceOwed: parseAmount(row.balance_owed),
    totalOwed: parseAmount(row.owed_total),
    totalPaid: parseAmount(row.paid_total),
    pay_schedule: (row.pay_schedule ?? 'AD_HOC') as PaySchedule,
    last_payment_date: row.last_payment_date ?? null,
  };
}

export function mapStatementRowToDetailView(
  row: BackendWholesalerStatementRow,
): WholesalerStatementRowView {
  const amount = parseAmount(row.amount);
  const ledgerEntryKind: LedgerEntryKind =
    row.ledger_entry_kind ??
    (row.type === 'PAYMENT'
      ? 'PAYMENT'
      : row.obligation_kind === 'VENDOR_EXPENSE'
        ? 'VENDOR_EXPENSE'
        : 'SHOW_OBLIGATION');
  const showNameDefault =
    ledgerEntryKind === 'VENDOR_EXPENSE'
      ? row.description?.trim() || 'Vendor expense'
      : (row.show_name ?? '—');
  return {
    date: row.date,
    type: row.type,
    showId: row.show_id,
    showName: showNameDefault,
    amountOwed: row.type === 'OWED' ? amount : null,
    amountPaid: row.type === 'PAYMENT' ? amount : null,
    runningBalance: parseAmount(row.running_balance),
    entryId: row.entry_id,
    calculationMethod: row.calculation_method,
    ledgerEntryKind,
    obligationKind: row.obligation_kind,
    description: row.description,
    lines:
      row.lines?.map((l) => ({
        itemName: l.item_name,
        quantity: l.quantity,
        unitPriceCents: l.unit_price_cents,
        lineTotalCents: l.line_total_cents,
      })) ?? undefined,
  };
}
