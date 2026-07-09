import {
  vendorDetailLedgerExpenseHref,
  vendorDetailLedgerPaymentHref,
} from '@/app/(admin)/admin/_lib/vendorRoutes';
import {
  fetchWholesalerAttachmentsBatch,
  type WholesalerAttachmentBatchRow,
} from '@/src/lib/api/wholesalers';

import {
  WORKFLOW_VENDOR_ATTACHMENT_SOURCE_CHARGE,
  WORKFLOW_VENDOR_ATTACHMENT_SOURCE_PAYMENT,
} from '@/app/(admin)/admin/_lib/adminWorkflowCopy';

export type VendorDetailAttachmentSourceType = 'payment' | 'vendor_charge';

export type VendorDetailAttachmentRow = {
  id: string;
  filename: string;
  contentType: string;
  createdAt: string;
  sourceType: VendorDetailAttachmentSourceType;
  sourceLabel: string;
  sourceDate: string;
  sourceHref: string;
};

const VENDOR_DETAIL_ATTACHMENTS_LIMIT = 8;

function mapBatchRow(
  vendorId: string,
  row: WholesalerAttachmentBatchRow,
): VendorDetailAttachmentRow {
  return {
    id: row.id,
    filename: row.filename,
    contentType: row.contentType,
    createdAt: row.createdAt,
    sourceType: row.sourceType,
    sourceLabel: row.sourceLabel,
    sourceDate: row.sourceDate,
    sourceHref:
      row.sourceType === 'payment'
        ? vendorDetailLedgerPaymentHref(vendorId, row.sourceId)
        : vendorDetailLedgerExpenseHref(vendorId, row.sourceId),
  };
}

/** Batch fetch recent vendor attachments from the server. */
export async function fetchVendorDetailAttachments(args: {
  vendorId: string;
}): Promise<VendorDetailAttachmentRow[]> {
  const rows = await fetchWholesalerAttachmentsBatch(
    args.vendorId,
    VENDOR_DETAIL_ATTACHMENTS_LIMIT,
  );
  return rows.map((row) => mapBatchRow(args.vendorId, row));
}

export function vendorAttachmentSourceLabel(
  sourceType: VendorDetailAttachmentSourceType,
): string {
  return sourceType === 'payment'
    ? WORKFLOW_VENDOR_ATTACHMENT_SOURCE_PAYMENT
    : WORKFLOW_VENDOR_ATTACHMENT_SOURCE_CHARGE;
}
