"use client";

import { WorkspaceAlertBand } from "@/app/(admin)/admin/_components/workspace/WorkspaceAlertBand";
import { WORKFLOW_DASHBOARD_FIRST_RUN_CTA } from "@/app/(admin)/admin/_lib/adminWorkflowCopy";
import type { DashboardHeroStatusBandKind } from "../_lib/dashboardSummary";

/** Dashboard adapter — maps summary status band to {@link WorkspaceAlertBand}. */
export function DashboardHeroStatusBand({
  kind,
  calmMessage,
  welcomeMessage,
  welcomeHref,
  attentionHint,
  attentionHref,
}: {
  kind: DashboardHeroStatusBandKind;
  calmMessage: string | null;
  welcomeMessage: string | null;
  welcomeHref: string | null;
  attentionHint: string | null;
  attentionHref: string | null;
}) {
  if (kind === "none") return null;

  if (kind === "welcome" && welcomeMessage != null) {
    return (
      <WorkspaceAlertBand
        variant="welcome"
        href={welcomeHref ?? undefined}
        ariaLabel={WORKFLOW_DASHBOARD_FIRST_RUN_CTA}
      >
        {welcomeMessage}
      </WorkspaceAlertBand>
    );
  }

  if (kind === "calm" && calmMessage != null) {
    return (
      <WorkspaceAlertBand variant="calm">{calmMessage}</WorkspaceAlertBand>
    );
  }

  if (kind === "attention" && attentionHint != null) {
    return (
      <WorkspaceAlertBand
        variant="attention"
        href={attentionHref ?? undefined}
        ariaLabel={attentionHint}
      >
        {attentionHint}
      </WorkspaceAlertBand>
    );
  }

  return null;
}
