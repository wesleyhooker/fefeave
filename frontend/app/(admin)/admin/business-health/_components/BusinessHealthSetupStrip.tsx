"use client";

import Link from "next/link";
import {
  WORKFLOW_BH_SETUP_HEADING,
  WORKFLOW_BH_SETUP_STEP_CASH,
  WORKFLOW_BH_SETUP_STEP_PREFERENCES,
  WORKFLOW_BH_SETUP_STEP_SHOW,
} from "@/app/(admin)/admin/_lib/adminWorkflowCopy";
import {
  SETTINGS_FINANCIAL_HREF,
  SHOWS_HREF,
} from "@/app/(admin)/admin/_lib/adminSidebarNav";
import { workspaceActionSecondarySm } from "@/app/(admin)/admin/_components/workspaceUi";

export function BusinessHealthSetupStrip({
  onRequestSnapshotPanel,
}: {
  onRequestSnapshotPanel: () => void;
}) {
  return (
    <div
      className="rounded-lg border border-admin-border/85 bg-admin-mutedStrip/40 px-4 py-3"
      role="region"
      aria-label={WORKFLOW_BH_SETUP_HEADING}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-admin-inkMuted">
        {WORKFLOW_BH_SETUP_HEADING}
      </p>
      <ol className="mt-2 flex flex-wrap items-center gap-x-1 gap-y-1 text-sm text-admin-ink">
        <li>
          <Link
            href={SETTINGS_FINANCIAL_HREF}
            className="font-medium text-admin-actionPrimary underline-offset-2 hover:underline"
          >
            1. {WORKFLOW_BH_SETUP_STEP_PREFERENCES}
          </Link>
        </li>
        <li aria-hidden="true" className="text-admin-inkMuted">
          ·
        </li>
        <li>
          <Link
            href={SHOWS_HREF}
            className="font-medium text-admin-actionPrimary underline-offset-2 hover:underline"
          >
            2. {WORKFLOW_BH_SETUP_STEP_SHOW}
          </Link>
        </li>
        <li aria-hidden="true" className="text-admin-inkMuted">
          ·
        </li>
        <li>
          <button
            type="button"
            className={`${workspaceActionSecondarySm} !min-h-0 !px-0 !py-0 !shadow-none !border-0 !bg-transparent font-medium text-admin-actionPrimary underline-offset-2 hover:!bg-transparent hover:underline`}
            onClick={onRequestSnapshotPanel}
          >
            3. {WORKFLOW_BH_SETUP_STEP_CASH}
          </button>
        </li>
      </ol>
    </div>
  );
}
