"use client";

import { Suspense } from "react";
import { LedgerPageSkeleton } from "../_components/AdminPageSkeletons";
import FinancialActivityPageContent from "../financials/activity/FinancialActivityPageContent";

export default function AdminLedgerPage() {
  return (
    <Suspense fallback={<LedgerPageSkeleton />}>
      <FinancialActivityPageContent />
    </Suspense>
  );
}
