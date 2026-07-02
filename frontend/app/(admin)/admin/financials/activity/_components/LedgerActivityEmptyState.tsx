"use client";

import {
  WORKFLOW_LEDGER_EMPTY_BODY,
  WORKFLOW_LEDGER_EMPTY_CTA_PURCHASES,
  WORKFLOW_LEDGER_EMPTY_CTA_SHOWS,
  WORKFLOW_LEDGER_EMPTY_TITLE,
  WORKFLOW_LEDGER_FILTER_EMPTY_BODY,
  WORKFLOW_LEDGER_FILTER_EMPTY_CLEAR,
  WORKFLOW_LEDGER_FILTER_EMPTY_TITLE,
} from "@/app/(admin)/admin/_lib/adminWorkflowCopy";
import {
  PURCHASES_HREF,
  SHOWS_HREF,
} from "@/app/(admin)/admin/_lib/adminSidebarNav";
import { WorkspaceEmptyState } from "@/app/(admin)/admin/_components/WorkspaceEmptyState";
import type { LedgerEmptyStateKind } from "../_lib/ledgerEmptyState";

export function LedgerActivityEmptyState({
  kind,
  onClearFilters,
}: {
  kind: Exclude<LedgerEmptyStateKind, null>;
  onClearFilters: () => void;
}) {
  if (kind === "true-empty") {
    return (
      <WorkspaceEmptyState
        variant="plain"
        title={WORKFLOW_LEDGER_EMPTY_TITLE}
        body={WORKFLOW_LEDGER_EMPTY_BODY}
        primaryAction={{
          label: WORKFLOW_LEDGER_EMPTY_CTA_SHOWS,
          href: SHOWS_HREF,
        }}
        secondaryAction={{
          label: WORKFLOW_LEDGER_EMPTY_CTA_PURCHASES,
          href: PURCHASES_HREF,
        }}
      />
    );
  }

  return (
    <WorkspaceEmptyState
      variant="plain"
      title={WORKFLOW_LEDGER_FILTER_EMPTY_TITLE}
      body={WORKFLOW_LEDGER_FILTER_EMPTY_BODY}
      primaryAction={{
        label: WORKFLOW_LEDGER_FILTER_EMPTY_CLEAR,
        onClick: onClearFilters,
      }}
    />
  );
}
