"use client";

import { useEffect } from "react";
import {
  buildWorkspaceAttentionItems,
  countActiveShows,
  countAttentionItemsForBell,
  countVendorsOwing,
  parseBalanceAmount,
} from "../_lib/workspaceAttentionItems";
import { useAdminWorkspaceData } from "./AdminWorkspaceDataProvider";
import { useWorkspaceAttention } from "./WorkspaceAttentionContext";

/**
 * Loads workspace attention signals for the bell dropdown Needs attention section.
 * Uses shared admin workspace data cache — not tied to Dashboard page lifecycle.
 */
export function WorkspaceAttentionSync() {
  const { setAttentionState } = useWorkspaceAttention();
  const { shows, showsError, balances, balancesError } =
    useAdminWorkspaceData();

  useEffect(() => {
    if (
      shows == null &&
      balances == null &&
      showsError == null &&
      balancesError == null
    ) {
      return;
    }

    const balanceRows = balances ?? [];
    const totalOutstandingBalance = balanceRows.reduce(
      (sum, row) => sum + parseBalanceAmount(row.balance_owed),
      0,
    );

    const items = buildWorkspaceAttentionItems({
      showsError,
      balancesError,
      openShowsCount: shows != null ? countActiveShows(shows) : 0,
      vendorsOwingCount: countVendorsOwing(balanceRows),
      totalOutstandingBalance,
    });

    setAttentionState(countAttentionItemsForBell(items), items);
  }, [shows, showsError, balances, balancesError, setAttentionState]);

  return null;
}
