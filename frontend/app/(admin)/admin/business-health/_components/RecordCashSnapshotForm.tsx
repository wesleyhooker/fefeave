"use client";

import { useCallback, useEffect, useState } from "react";
import {
  workspaceActionCompleteMd,
  workspaceActionSecondarySm,
  workspaceFormLabel,
  workspaceTextInput,
} from "@/app/(admin)/admin/_components/workspaceUi";
import { WorkspaceFormPanelSkeleton } from "@/app/(admin)/admin/_components/AdminPageSkeletons";
import {
  createCashSnapshot,
  fetchLatestCashSnapshot,
} from "@/src/lib/api/cash-snapshots";
import { fetchFinancialRecommendations } from "@/src/lib/api/financial-recommendations";

function toNum(value: string | null | undefined): number {
  if (value == null) return 0;
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function RecordCashSnapshotForm({
  onSuccess,
}: {
  onSuccess?: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [snapshotDate, setSnapshotDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [snapshotAmount, setSnapshotAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const loadDefaults = useCallback(async () => {
    setLoading(true);
    try {
      const [recommendations, latest] = await Promise.all([
        fetchFinancialRecommendations(),
        fetchLatestCashSnapshot(),
      ]);
      if (latest?.snapshot_date) {
        setSnapshotDate(latest.snapshot_date.slice(0, 10));
      }
      if (recommendations.available && recommendations.current_cash != null) {
        setSnapshotAmount(String(toNum(recommendations.current_cash)));
      } else if (latest?.amount) {
        setSnapshotAmount(String(toNum(latest.amount)));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDefaults();
  }, [loadDefaults]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    const amount = Number(snapshotAmount);
    if (!Number.isFinite(amount) || amount < 0) {
      setSubmitError("Enter a valid cash amount.");
      return;
    }
    setSubmitting(true);
    try {
      await createCashSnapshot({
        snapshot_date: snapshotDate,
        amount,
        source: "MANUAL",
        notes: "Reconciled from Business Health",
      });
      onSuccess?.();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <WorkspaceFormPanelSkeleton rows={2} />;
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      <div>
        <label className={workspaceFormLabel} htmlFor="bh-panel-snapshot-date">
          Snapshot date
        </label>
        <input
          id="bh-panel-snapshot-date"
          type="date"
          className={`${workspaceTextInput} mt-1 w-full`}
          value={snapshotDate}
          onChange={(e) => setSnapshotDate(e.target.value)}
          required
        />
      </div>
      <div>
        <label
          className={workspaceFormLabel}
          htmlFor="bh-panel-snapshot-amount"
        >
          Cash on hand
        </label>
        <input
          id="bh-panel-snapshot-amount"
          type="number"
          min={0}
          step="0.01"
          className={`${workspaceTextInput} mt-1 w-full`}
          value={snapshotAmount}
          onChange={(e) => setSnapshotAmount(e.target.value)}
          required
        />
      </div>
      {submitError ? (
        <p className="text-sm text-red-700">{submitError}</p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          className={workspaceActionCompleteMd}
          disabled={submitting}
        >
          {submitting ? "Saving…" : "Save snapshot"}
        </button>
        <button
          type="button"
          className={workspaceActionSecondarySm}
          onClick={() => void loadDefaults()}
          disabled={submitting}
        >
          Reset
        </button>
      </div>
    </form>
  );
}
