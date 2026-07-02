/**
 * Shared skeleton loading placeholders for admin pages.
 * Layout-matching, one cohesive skeleton per page. Uses animate-pulse and warm admin tokens.
 */
import {
  WorkspaceGrid,
  WorkspaceGridItem,
} from "@/app/(admin)/admin/_components/WorkspaceGrid";
import {
  AdminWorkspacePageIntro,
  AdminWorkspacePageLayout,
} from "@/app/(admin)/admin/_components/AdminWorkspacePageLayout";
import {
  dashboardHeroMetricCell,
  dashboardHeroMetricCellLead,
  dashboardPadX,
  dashboardWeeklyHeaderBand,
  dashboardWeeklyStatusCard,
} from "@/app/(admin)/admin/dashboard/_components/dashboardStructure";
import {
  WORKSPACE_SECTION_CARD,
  WORKSPACE_SECTION_CARD_BODY,
  WORKSPACE_ENTITY_HEADER_SHELL,
} from "@/app/(admin)/admin/_lib/workspaceEntityDetailLayout";
import {
  BH_HERO_CASH_GRID,
  BH_HERO_CASH_TIER,
  BH_HERO_COPY,
  BH_HERO_SHELL,
  BH_HERO_VISUAL_BAND,
} from "@/app/(admin)/admin/business-health/_lib/businessHealthHeroLayout";
import {
  SHOW_DETAIL_PAGE_GRID,
  SHOW_DETAIL_PAGE_STACK,
  SHOW_DETAIL_PRIMARY_COLUMN,
  SHOW_DETAIL_RAIL_CARD_SURFACE,
  SHOW_DETAIL_RAIL_COLUMN,
} from "@/app/(admin)/admin/shows/[id]/_lib/showDetailLayout";
import {
  SHOW_DETAIL_HERO_ART_CELL,
  SHOW_DETAIL_HERO_BANNER,
  SHOW_DETAIL_HERO_IDENTITY,
  SHOW_DETAIL_HERO_KPI_CELL,
  SHOW_DETAIL_HERO_KPI_ROW,
} from "@/app/(admin)/admin/shows/[id]/_lib/showDetailHeroLayout";
import {
  VENDOR_DETAIL_PAGE_GRID,
  VENDOR_DETAIL_PAGE_STACK,
  VENDOR_DETAIL_PRIMARY_COLUMN,
  VENDOR_DETAIL_RAIL_COLUMN,
} from "@/app/(admin)/admin/wholesalers/[id]/_lib/vendorDetailLayout";
import {
  VENDOR_DETAIL_HERO_BANNER,
  VENDOR_DETAIL_HERO_BODY,
  VENDOR_DETAIL_HERO_CONTENT_ZONE,
  VENDOR_DETAIL_HERO_IDENTITY,
  VENDOR_DETAIL_HERO_KPI_CELL,
  VENDOR_DETAIL_HERO_KPI_ROW,
  VENDOR_DETAIL_HERO_SCENE_PANEL,
} from "@/app/(admin)/admin/wholesalers/[id]/_lib/vendorDetailHeroLayout";
import {
  PURCHASES_FEED_DESKTOP_GUIDE,
  PURCHASES_FEED_LIST,
  PURCHASES_FEED_ROW,
} from "@/app/(admin)/admin/purchases/_lib/purchasesFeedLayout";
import {
  PURCHASES_HERO_SHELL,
  PURCHASES_HERO_STATS,
  PURCHASES_HERO_STATS_CELL,
  PURCHASES_HERO_STATS_GRID,
  PURCHASES_HERO_VISUAL_BAND,
  PURCHASES_HERO_COPY,
} from "@/app/(admin)/admin/purchases/_lib/purchasesHeroLayout";
import { workspaceShowsCurrentPeriodListSurface } from "@/app/(admin)/admin/_lib/workspaceThisWeekSurface";
import {
  workspaceCard,
  workspaceCardHeader,
  workspaceInsetFlatList,
  workspaceSectionToolbar,
  workspaceShellBg,
  workspaceTheadSticky,
} from "./workspaceUi";
import {
  AdminPageContainer,
  AdminPageIntroSection,
} from "./AdminPageContainer";
import { TopLevelPageSkeletonShell } from "./TopLevelPageSkeletonShell";
import { WORKSPACE_TOP_LEVEL_PAGE_HEADERS } from "../_lib/workspaceTopLevelPageHeaders";

const skeletonBarBase = "rounded bg-admin-mutedStrip animate-pulse";

/** Warm-clay pulse bar — shared primitive for admin loading placeholders. */
export function SkeletonBar({
  className = "h-4 w-24",
}: {
  className?: string;
}) {
  return (
    <span
      className={`inline-block ${skeletonBarBase} ${className}`}
      aria-hidden
    />
  );
}

/** Section card shell matching {@link WorkspaceSectionCard} rhythm. */
export function WorkspaceSectionCardSkeleton({
  warmRail = false,
  bodyLines = 3,
  tall = false,
}: {
  warmRail?: boolean;
  bodyLines?: number;
  tall?: boolean;
}) {
  return (
    <div
      className={`min-w-0 overflow-hidden shadow-workspace-surface-warm-sm ${
        warmRail ? SHOW_DETAIL_RAIL_CARD_SURFACE : WORKSPACE_SECTION_CARD
      }`}
      aria-hidden
    >
      <div className={WORKSPACE_SECTION_CARD_BODY}>
        <SkeletonBar className="h-6 w-44 max-w-full" />
        <SkeletonBar className="mt-2 h-3 w-full max-w-md" />
        <div className={`space-y-3 ${tall ? "mt-5" : "mt-4"}`}>
          {Array.from({ length: bodyLines }, (_, i) => (
            <SkeletonBar key={i} className="h-10 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Compact form panel placeholder (settings side panels, snapshot forms). */
export function WorkspaceFormPanelSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-4" aria-hidden>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="space-y-2">
          <SkeletonBar className="h-3 w-28" />
          <SkeletonBar className="h-10 w-full max-w-sm" />
        </div>
      ))}
      <SkeletonBar className="h-10 w-full max-w-[12rem]" />
    </div>
  );
}

/** Table with header labels and N rows of skeleton cells. */
export function TableSkeleton({
  cols,
  rows = 4,
  headers,
}: {
  cols: number;
  rows?: number;
  headers?: string[];
}) {
  return (
    <table className="min-w-full divide-y divide-gray-100">
      <thead className={workspaceShellBg}>
        <tr>
          {headers
            ? headers.map((h) => (
                <th
                  key={h}
                  scope="col"
                  className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
                >
                  {h}
                </th>
              ))
            : Array.from({ length: cols }, (_, i) => (
                <th
                  key={i}
                  scope="col"
                  className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
                >
                  <SkeletonBar className="w-16" />
                </th>
              ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100 bg-white">
        {Array.from({ length: rows }, (_, i) => (
          <tr key={i}>
            {Array.from({ length: cols }, (_, j) => (
              <td key={j} className="px-4 py-3">
                <SkeletonBar
                  className={
                    j === cols - 1 ? "w-20 ml-auto" : j === 0 ? "w-32" : "w-24"
                  }
                />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Shared page-aware header placeholder (title row + utilities + subtitle). */
export function WorkspacePageHeaderIntroSkeleton() {
  return (
    <header className="py-4 md:py-5">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-nowrap sm:items-center sm:justify-between sm:gap-4">
        <SkeletonBar className="h-8 w-40 max-w-full" />
        <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
          <SkeletonBar className="hidden h-9 w-44 rounded-lg md:inline-block" />
          <SkeletonBar className="h-9 w-9 rounded-lg" />
          <SkeletonBar className="h-9 w-9 rounded-lg" />
          <SkeletonBar className="h-9 w-9 rounded-lg" />
        </div>
      </div>
      <SkeletonBar className="mt-3 h-4 w-64 max-w-full" />
    </header>
  );
}

/** Dashboard content skeleton (intro supplied by {@link AdminWorkspacePageLayout} `pageHeader`). */
export function DashboardContentSkeleton() {
  return (
    <WorkspaceGrid variant="stack">
      <WorkspaceGridItem span="full">
        <section className={dashboardWeeklyStatusCard} aria-hidden>
          <div className={dashboardWeeklyHeaderBand}>
            <SkeletonBar className="h-5 w-32 max-w-full" />
            <SkeletonBar className="mt-2 h-3 w-40 max-w-full" />
          </div>
          <div className={`${dashboardPadX} py-3 sm:py-4`}>
            <div className="grid grid-cols-2 gap-px rounded-xl border border-stone-200/90 bg-stone-200/80 p-px lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={`flex min-h-[7.5rem] flex-col bg-white ${i === 0 ? dashboardHeroMetricCellLead : dashboardHeroMetricCell}`}
                >
                  <SkeletonBar className="h-2.5 w-16" />
                  <SkeletonBar
                    className={`${i === 0 ? "mt-3 h-10 w-32" : "mt-2.5 h-7 w-20"} max-w-full`}
                  />
                  <SkeletonBar className="mt-3 h-3 w-full max-w-[8rem]" />
                </div>
              ))}
            </div>
          </div>
          <div className={`border-t border-stone-100/90 ${dashboardPadX} py-3`}>
            <SkeletonBar className="h-3 w-full max-w-md" />
          </div>
        </section>
      </WorkspaceGridItem>
      <WorkspaceGridItem span="full">
        <div className="mt-1" aria-hidden>
          <SkeletonBar className="h-3 w-36" />
          <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-6">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="min-h-[15.5rem] rounded-2xl border border-stone-200/90 bg-white lg:col-span-6"
              >
                <div className="border-b border-stone-100/90 bg-stone-50/35 px-4 py-3">
                  <SkeletonBar className="h-9 w-28" />
                </div>
                <div className="space-y-3 px-4 py-4">
                  {[0, 1, 2].map((j) => (
                    <div key={j} className="flex justify-between gap-3">
                      <SkeletonBar className="h-3 w-24" />
                      <SkeletonBar className="h-3 w-28" />
                    </div>
                  ))}
                </div>
                <div className="border-t border-stone-100/90 px-4 py-3">
                  <SkeletonBar className="h-10 w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </WorkspaceGridItem>
      <WorkspaceGridItem span="full">
        <div
          className="mt-1 rounded-2xl border border-stone-200/90 bg-stone-50/55 px-4 py-4 sm:px-5"
          aria-hidden
        >
          <div className="grid grid-cols-1 gap-4 divide-y divide-stone-200/70 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {[0, 1, 2].map((i) => (
              <div key={i} className="space-y-2 px-1 py-1 sm:px-3">
                <SkeletonBar className="h-3 w-28" />
                <SkeletonBar className="h-6 w-24" />
                <SkeletonBar className="h-3 w-32" />
              </div>
            ))}
          </div>
        </div>
      </WorkspaceGridItem>
    </WorkspaceGrid>
  );
}

/** @deprecated Prefer {@link AdminWorkspacePageLayout} `pageHeader` + {@link DashboardContentSkeleton}. */
export function DashboardSkeleton() {
  return (
    <>
      <AdminPageIntroSection containerTier="full">
        <WorkspacePageHeaderIntroSkeleton />
      </AdminPageIntroSection>
      <AdminPageContainer containerTier="full">
        <DashboardContentSkeleton />
      </AdminPageContainer>
    </>
  );
}

function BalancesContentSkeleton() {
  return (
    <WorkspaceGrid variant="stack" className="gap-6 md:gap-8">
      <WorkspaceGridItem span="full">
        <div className={`overflow-hidden ${workspaceCard}`}>
          <div className="flex flex-col gap-4 p-4 sm:p-5 md:flex-row md:items-center md:gap-0">
            <div className="min-w-0 md:flex-1 md:pr-8">
              <SkeletonBar className="h-9 w-36 max-w-full sm:h-10 sm:w-44" />
              <SkeletonBar className="mt-1.5 h-3 w-20" />
            </div>
            <div className="grid grid-cols-3 gap-4 border-t border-stone-200/80 pt-5 sm:gap-6 md:flex-1 md:border-l md:border-t-0 md:pt-0 md:pl-8">
              {[0, 1, 2].map((i) => (
                <div key={i} className="min-w-0">
                  <SkeletonBar className="h-5 w-16 max-w-full sm:h-6 sm:w-20" />
                  <SkeletonBar className="mt-1.5 h-3 w-full max-w-[5.5rem]" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </WorkspaceGridItem>
      <WorkspaceGridItem span="full">
        <div
          className={`overflow-hidden rounded-lg border border-admin-border/90 ${workspaceSectionToolbar}`}
        >
          <SkeletonBar className="h-10 w-full max-w-full rounded-lg sm:max-w-sm" />
        </div>
      </WorkspaceGridItem>
      <WorkspaceGridItem span="full">
        <div className={`overflow-hidden ${workspaceCard}`}>
          <div className="overflow-x-auto">
            <TableSkeleton
              cols={7}
              rows={6}
              headers={[
                "Status",
                "Vendor",
                "Balance owed",
                "Total owed",
                "Total paid",
                "Last payment",
                "",
              ]}
            />
          </div>
        </div>
      </WorkspaceGridItem>
    </WorkspaceGrid>
  );
}

/** Vendors index loading shell — page-aware header + table placeholders. */
export function BalancesPageSkeleton() {
  return (
    <TopLevelPageSkeletonShell
      pageHeader={WORKSPACE_TOP_LEVEL_PAGE_HEADERS.vendors}
    >
      <BalancesContentSkeleton />
    </TopLevelPageSkeletonShell>
  );
}

/** Purchases index hero — matches {@link PurchasesHeroCard} shell. */
export function PurchasesHeroSkeleton() {
  return (
    <section className={PURCHASES_HERO_SHELL} aria-hidden>
      <div className={PURCHASES_HERO_VISUAL_BAND}>
        <div className={PURCHASES_HERO_COPY}>
          <SkeletonBar className="h-7 w-48 max-w-full sm:h-8" />
          <SkeletonBar className="mt-3 h-4 w-full max-w-sm" />
        </div>
      </div>
      <div className={PURCHASES_HERO_STATS}>
        <div className={PURCHASES_HERO_STATS_GRID}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={PURCHASES_HERO_STATS_CELL}>
              <SkeletonBar className="h-8 w-16 max-w-full" />
              <SkeletonBar className="mt-2 h-3 w-20 max-w-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function PurchasesFeedToolbarSkeleton() {
  return (
    <div
      className={`overflow-hidden rounded-lg border border-admin-border/90 ${workspaceSectionToolbar}`}
      aria-hidden
    >
      <div className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:p-4">
        <SkeletonBar className="h-10 w-full max-w-xs rounded-lg" />
        <SkeletonBar className="h-10 w-32 rounded-lg" />
        <SkeletonBar className="h-10 w-28 rounded-lg sm:ml-auto" />
      </div>
    </div>
  );
}

/** Purchases activity feed rows — desktop register + stacked mobile. */
export function PurchasesFeedListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className={workspaceShowsCurrentPeriodListSurface} aria-hidden>
      <div className={PURCHASES_FEED_DESKTOP_GUIDE}>
        {[0, 1, 2, 3].map((i) => (
          <SkeletonBar key={i} className="h-3 w-16" />
        ))}
      </div>
      <ul className={PURCHASES_FEED_LIST}>
        {Array.from({ length: rows }, (_, i) => (
          <li key={i} className={PURCHASES_FEED_ROW}>
            <div className="flex min-w-0 items-start gap-3 md:col-span-1">
              <SkeletonBar className="h-9 w-9 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <SkeletonBar className="h-3 w-16" />
                <SkeletonBar className="h-4 w-40 max-w-full" />
                <SkeletonBar className="h-3 w-28" />
              </div>
            </div>
            <SkeletonBar className="hidden h-4 w-24 md:block" />
            <SkeletonBar className="hidden h-4 w-20 md:block" />
            <SkeletonBar className="h-5 w-16 justify-self-end" />
          </li>
        ))}
      </ul>
    </div>
  );
}

function PurchasesContentSkeleton() {
  return (
    <div className="space-y-4 sm:space-y-5" aria-hidden>
      <PurchasesHeroSkeleton />
      <PurchasesFeedToolbarSkeleton />
      <div className="space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between gap-2">
          <SkeletonBar className="h-5 w-36" />
          <SkeletonBar className="h-4 w-24" />
        </div>
        <PurchasesFeedListSkeleton />
      </div>
    </div>
  );
}

/** Purchases index loading shell. */
export function PurchasesPageSkeleton() {
  return (
    <TopLevelPageSkeletonShell
      pageHeader={WORKSPACE_TOP_LEVEL_PAGE_HEADERS.purchases}
    >
      <PurchasesContentSkeleton />
    </TopLevelPageSkeletonShell>
  );
}

/** Business Health hero — matches {@link BusinessHealthHeroCard} shell. */
export function BusinessHealthHeroSkeleton() {
  return (
    <section className={BH_HERO_SHELL} aria-hidden>
      <div className={BH_HERO_VISUAL_BAND}>
        <div className={BH_HERO_COPY}>
          <SkeletonBar className="h-4 w-32" />
          <SkeletonBar className="mt-3 h-8 w-52 max-w-full" />
          <SkeletonBar className="mt-2 h-4 w-full max-w-sm" />
        </div>
      </div>
      <div className={BH_HERO_CASH_TIER}>
        <div className={BH_HERO_CASH_GRID}>
          <div className="space-y-3 border-b border-stone-200/70 pb-6 md:border-b-0 md:border-r md:pb-0 md:pr-8">
            <SkeletonBar className="h-3 w-28" />
            <SkeletonBar className="h-10 w-36" />
            <SkeletonBar className="h-3 w-full max-w-xs" />
          </div>
          <div className="space-y-3 pt-6 md:pt-0">
            <SkeletonBar className="h-4 w-32" />
            <SkeletonBar className="h-10 w-full max-w-sm" />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Execution tracking card body placeholder. */
export function BusinessHealthExecutionSectionSkeleton() {
  return (
    <div className={`overflow-hidden ${workspaceCard}`} aria-hidden>
      <div className={workspaceCardHeader}>
        <SkeletonBar className="h-5 w-44" />
        <SkeletonBar className="mt-2 h-3 w-64 max-w-full" />
      </div>
      <div className="space-y-4 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <SkeletonBar key={i} className="h-3 w-16" />
          ))}
        </div>
        {Array.from({ length: 3 }, (_, i) => (
          <SkeletonBar key={i} className="h-14 w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}

/** Owner payout history list placeholder. */
export function BusinessHealthHistorySectionSkeleton() {
  return (
    <div className={`overflow-hidden ${workspaceCard}`} aria-hidden>
      <div className={workspaceCardHeader}>
        <SkeletonBar className="h-5 w-40" />
        <SkeletonBar className="mt-2 h-3 w-56 max-w-full" />
      </div>
      <ul
        className={`${workspaceInsetFlatList} divide-y divide-admin-border/45`}
      >
        {Array.from({ length: 3 }, (_, i) => (
          <li
            key={i}
            className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5"
          >
            <div className="min-w-0 space-y-2">
              <SkeletonBar className="h-4 w-32" />
              <SkeletonBar className="h-3 w-24" />
            </div>
            <SkeletonBar className="h-5 w-20 shrink-0" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Business Health page content — hero + execution + history stack. */
export function BusinessHealthContentSkeleton() {
  return (
    <div className="space-y-7 md:space-y-8" aria-hidden>
      <BusinessHealthHeroSkeleton />
      <BusinessHealthExecutionSectionSkeleton />
      <BusinessHealthHistorySectionSkeleton />
    </div>
  );
}

/** Business Health index loading shell. */
export function BusinessHealthTopLevelSkeleton() {
  return (
    <TopLevelPageSkeletonShell
      pageHeader={WORKSPACE_TOP_LEVEL_PAGE_HEADERS.businessHealth}
    >
      <BusinessHealthContentSkeleton />
    </TopLevelPageSkeletonShell>
  );
}

/** Payments page: intro + subtitle + primary action, table with chevron column. */
export function PaymentsTableSkeleton() {
  return (
    <>
      <AdminPageIntroSection>
        <header>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
            <div className="min-w-0">
              <SkeletonBar className="h-8 w-40 max-w-full" />
              <SkeletonBar className="mt-2 h-4 w-48 max-w-full" />
            </div>
            <SkeletonBar className="h-10 w-full shrink-0 rounded-lg sm:mt-1 sm:w-40" />
          </div>
        </header>
      </AdminPageIntroSection>
      <AdminPageContainer>
        <div className={`hidden overflow-hidden md:block ${workspaceCard}`}>
          <table className="min-w-full divide-y divide-gray-100">
            <thead className={workspaceTheadSticky}>
              <tr>
                <th
                  scope="col"
                  className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 sm:px-4"
                >
                  Date
                </th>
                <th
                  scope="col"
                  className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 sm:px-4"
                >
                  Vendor
                </th>
                <th
                  scope="col"
                  className="px-3 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500 sm:px-4"
                >
                  Amount
                </th>
                <th
                  scope="col"
                  className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 sm:px-4"
                >
                  Method
                </th>
                <th
                  scope="col"
                  className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 sm:px-4"
                >
                  Reference
                </th>
                <th scope="col" className="relative px-2 py-3 sm:px-3">
                  <span className="sr-only">Open</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {Array.from({ length: 5 }, (_, i) => (
                <tr key={i}>
                  <td className="whitespace-nowrap px-3 py-2.5 sm:px-4">
                    <SkeletonBar className="w-24" />
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 sm:px-4">
                    <SkeletonBar className="w-28" />
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right sm:px-4">
                    <SkeletonBar className="ml-auto w-16" />
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 sm:px-4">
                    <SkeletonBar className="w-14" />
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 sm:px-4">
                    <SkeletonBar className="w-20" />
                  </td>
                  <td className="whitespace-nowrap px-2 py-2.5 sm:px-3">
                    <SkeletonBar className="ml-auto w-4" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="space-y-3 pt-2 md:hidden">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className={`${workspaceCard} p-4`}>
              <SkeletonBar className="mb-2 w-24" />
              <SkeletonBar className="mb-2 w-32" />
              <SkeletonBar className="w-full" />
            </div>
          ))}
        </div>
      </AdminPageContainer>
    </>
  );
}

/** Shows page content skeleton (intro supplied by layout `pageHeader`). */
function ShowsIndexContentSkeleton() {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-12 xl:gap-x-10 xl:gap-y-8">
      <div className="min-w-0 space-y-5 md:space-y-6 xl:col-span-9">
        <ShowsIndexThisWeekSkeleton />
        <div className={`overflow-hidden ${workspaceCard}`}>
          <div className="border-b border-admin-border/80 px-4 py-4 sm:px-5">
            <SkeletonBar className="h-6 w-28" />
          </div>
          <div className="space-y-3 p-4">
            <SkeletonBar className="h-12 w-full rounded-lg" />
            <SkeletonBar className="h-12 w-full rounded-lg" />
          </div>
        </div>
      </div>
      <div className="hidden flex-col gap-4 xl:col-span-3 xl:flex xl:gap-5">
        <ShowsIndexRailSkeleton tall />
        <ShowsIndexRailSkeleton />
        <ShowsIndexRailSkeleton tall />
      </div>
    </div>
  );
}

/** Shows index loading shell. */
export function ShowsTableSkeleton() {
  return (
    <TopLevelPageSkeletonShell
      pageHeader={WORKSPACE_TOP_LEVEL_PAGE_HEADERS.shows}
    >
      <ShowsIndexContentSkeleton />
    </TopLevelPageSkeletonShell>
  );
}

function ShowsIndexRailSkeleton({ tall = false }: { tall?: boolean }) {
  return (
    <div className={`overflow-hidden ${workspaceCard}`}>
      <div className={workspaceCardHeader}>
        <SkeletonBar className="w-32" />
        <SkeletonBar className="mt-2 w-full" />
      </div>
      <div className="space-y-3 p-4 sm:p-5">
        <SkeletonBar className="h-4 w-full" />
        <SkeletonBar className="h-4 w-3/4" />
        {tall ? (
          <>
            <SkeletonBar className="mt-2 h-8 w-24" />
            <SkeletonBar className="h-10 w-full rounded-lg" />
            <SkeletonBar className="h-4 w-2/3" />
          </>
        ) : (
          <SkeletonBar className="h-10 w-full rounded-lg" />
        )}
      </div>
    </div>
  );
}

function ShowsIndexMainTableSkeleton({ rows }: { rows: number }) {
  return (
    <div className="overflow-hidden">
      <table className="min-w-full divide-y divide-gray-100">
        <thead className={workspaceShellBg}>
          <tr>
            {["Status", "Show", "Date", "Platform", "Profit", "Owed"].map(
              (h) => (
                <th
                  key={h}
                  scope="col"
                  className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 sm:px-4"
                >
                  {h}
                </th>
              ),
            )}
            <th scope="col" className="px-2 py-3 sm:px-3">
              <span className="sr-only">Navigate</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {Array.from({ length: rows }, (_, i) => (
            <tr key={i}>
              {Array.from({ length: 6 }, (_, j) => (
                <td key={j} className="px-3 py-2.5 sm:px-4">
                  <SkeletonBar className={j >= 4 ? "ml-auto w-16" : "w-24"} />
                </td>
              ))}
              <td className="px-2 py-2.5 text-right sm:px-3">
                <SkeletonBar className="ml-auto h-4 w-4 rounded" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ShowsIndexHeroSkeleton() {
  return (
    <div className="overflow-hidden rounded-workspace-xl border border-admin-border/90 bg-admin-surfaceElevated shadow-workspace-surface-warm">
      <div className="grid min-h-[17rem] grid-cols-1 gap-3 bg-[#fdf0e4] px-4 pb-0 pt-7 sm:px-5 sm:pt-8 md:min-h-[21rem] md:grid-cols-[minmax(0,40%)_minmax(0,60%)] md:items-end lg:min-h-[23rem]">
        <div className="min-w-0 space-y-3 pt-1 sm:pt-2 md:pb-4">
          <SkeletonBar className="h-3 w-28" />
          <SkeletonBar className="h-4 w-36" />
          <SkeletonBar className="mt-2 h-8 w-full max-w-md" />
          <SkeletonBar className="h-10 w-36 rounded-lg" />
        </div>
        <SkeletonBar className="h-[15rem] w-full justify-self-end sm:h-[17rem] md:h-[21rem] lg:h-[23rem]" />
      </div>
      <div className="grid grid-cols-2 gap-px border-t border-admin-border/80 bg-admin-surfaceElevated p-px lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="bg-admin-surfaceElevated px-4 py-6 sm:px-5">
            <SkeletonBar className="h-3 w-16" />
            <SkeletonBar className="mt-3 h-8 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ShowsIndexThisWeekSkeleton() {
  return (
    <div className="min-w-0 space-y-4 sm:space-y-5">
      <ShowsIndexHeroSkeleton />
      <div className="overflow-hidden rounded-lg border border-admin-border/90">
        <div className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:p-4">
          <SkeletonBar className="h-10 w-full max-w-xs rounded-lg" />
          <SkeletonBar className="h-10 w-40 rounded-lg" />
          <SkeletonBar className="h-10 w-24 rounded-lg sm:ml-auto" />
        </div>
      </div>
      <div className="overflow-hidden rounded-lg border border-admin-border/90 bg-admin-surfaceElevated shadow-workspace-surface-warm-sm">
        <ShowsIndexMainTableSkeleton rows={4} />
      </div>
    </div>
  );
}

function ShowDetailHeroSkeleton() {
  return (
    <div className={WORKSPACE_ENTITY_HEADER_SHELL} aria-hidden>
      <div className={SHOW_DETAIL_HERO_BANNER}>
        <div className={SHOW_DETAIL_HERO_IDENTITY}>
          <SkeletonBar className="h-8 w-44 max-w-full" />
          <SkeletonBar className="mt-2 h-5 w-20" />
          <div className="mt-2 flex flex-wrap gap-2">
            <SkeletonBar className="h-4 w-24" />
            <SkeletonBar className="h-4 w-16" />
          </div>
        </div>
        <div className={SHOW_DETAIL_HERO_KPI_ROW}>
          {[0, 1, 2].map((i) => (
            <div key={i} className={SHOW_DETAIL_HERO_KPI_CELL}>
              <SkeletonBar className="h-3 w-14" />
              <SkeletonBar className="mt-2 h-7 w-20" />
            </div>
          ))}
        </div>
        <div className={SHOW_DETAIL_HERO_ART_CELL}>
          <SkeletonBar className="h-full min-h-[4.5rem] w-full max-w-full rounded-md sm:min-h-[5.5rem] md:max-h-[9rem] md:max-w-[9rem]" />
        </div>
      </div>
    </div>
  );
}

function VendorDetailHeroSkeleton() {
  return (
    <section className={WORKSPACE_ENTITY_HEADER_SHELL} aria-hidden>
      <div className={VENDOR_DETAIL_HERO_BANNER}>
        <div className={VENDOR_DETAIL_HERO_CONTENT_ZONE}>
          <div className={VENDOR_DETAIL_HERO_BODY}>
            <div className={VENDOR_DETAIL_HERO_IDENTITY}>
              <SkeletonBar className="h-8 w-40 max-w-full" />
              <SkeletonBar className="mt-2 h-5 w-24" />
              <SkeletonBar className="mt-2 h-4 w-36 max-w-full" />
            </div>
            <div className={VENDOR_DETAIL_HERO_KPI_ROW}>
              {[0, 1, 2].map((i) => (
                <div key={i} className={VENDOR_DETAIL_HERO_KPI_CELL}>
                  <SkeletonBar className="h-3 w-14" />
                  <SkeletonBar className="mt-2 h-7 w-20" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className={VENDOR_DETAIL_HERO_SCENE_PANEL}>
          <SkeletonBar className="h-full min-h-[10rem] w-full" />
        </div>
      </div>
    </section>
  );
}

/** Show detail page body — hero + 8/4 obligations grid. */
export function ShowDetailPageSkeleton() {
  return (
    <div className={SHOW_DETAIL_PAGE_STACK} aria-hidden>
      <ShowDetailHeroSkeleton />
      <div className={SHOW_DETAIL_PAGE_GRID}>
        <div className={SHOW_DETAIL_PRIMARY_COLUMN}>
          <WorkspaceSectionCardSkeleton tall bodyLines={4} />
        </div>
        <div className={SHOW_DETAIL_RAIL_COLUMN}>
          <WorkspaceSectionCardSkeleton warmRail bodyLines={3} />
          <WorkspaceSectionCardSkeleton warmRail bodyLines={2} />
        </div>
      </div>
    </div>
  );
}

/** Vendor detail page body — hero + 8/4 payment / ledger grid. */
export function VendorDetailPageSkeleton() {
  return (
    <div className={VENDOR_DETAIL_PAGE_STACK} aria-hidden>
      <VendorDetailHeroSkeleton />
      <div className={VENDOR_DETAIL_PAGE_GRID}>
        <div className={VENDOR_DETAIL_PRIMARY_COLUMN}>
          <WorkspaceSectionCardSkeleton tall bodyLines={5} />
        </div>
        <div className={VENDOR_DETAIL_RAIL_COLUMN}>
          <WorkspaceSectionCardSkeleton warmRail bodyLines={4} />
          <WorkspaceSectionCardSkeleton warmRail bodyLines={2} />
        </div>
      </div>
    </div>
  );
}

function AdminSummaryStatGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-5" aria-hidden>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className={`min-h-[7.5rem] rounded-xl border border-admin-border/90 bg-admin-surfaceElevated p-4 shadow-workspace-surface-warm-sm`}
        >
          <SkeletonBar className="h-3 w-24" />
          <SkeletonBar className="mt-3 h-8 w-20" />
          <SkeletonBar className="mt-2 h-3 w-32 max-w-full" />
        </div>
      ))}
    </div>
  );
}

export function LedgerTimelineSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <ul className="mt-2 divide-y divide-stone-100" aria-hidden>
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="border-b border-stone-100 py-4 last:border-b-0">
          <SkeletonBar className="h-4 w-48 max-w-full" />
          <SkeletonBar className="mt-2 h-5 w-24" />
          <SkeletonBar className="mt-2 h-3 w-56 max-w-full" />
        </li>
      ))}
    </ul>
  );
}

/** Ledger page content — stats, filters, and timeline placeholders. */
export function LedgerContentSkeleton() {
  return (
    <WorkspaceGrid variant="stack" aria-hidden>
      <WorkspaceGridItem span="full">
        <section>
          <SkeletonBar className="mb-3 h-4 w-40" />
          <SkeletonBar className="mb-3 h-4 w-full max-w-xl" />
          <AdminSummaryStatGridSkeleton />
        </section>
      </WorkspaceGridItem>
      <WorkspaceGridItem span="full">
        <WorkspaceGrid variant="ledger-aside">
          <WorkspaceGridItem column="main">
            <WorkspaceGrid variant="stack" className="gap-6">
              <WorkspaceGridItem span="full">
                <div className={`overflow-hidden ${workspaceCard}`}>
                  <div className="space-y-4 p-4 sm:p-5">
                    <SkeletonBar className="h-4 w-16" />
                    <div className="grid gap-4 sm:grid-cols-2">
                      {[0, 1, 2, 3].map((i) => (
                        <SkeletonBar key={i} className="h-10 w-full" />
                      ))}
                    </div>
                    <SkeletonBar className="h-9 w-28" />
                  </div>
                </div>
              </WorkspaceGridItem>
              <WorkspaceGridItem span="full">
                <div className={`overflow-hidden ${workspaceCard}`}>
                  <div className="flex items-center justify-between gap-3 border-b border-stone-100 px-4 py-4 sm:px-5">
                    <SkeletonBar className="h-4 w-32" />
                    <SkeletonBar className="h-3 w-16" />
                  </div>
                  <LedgerTimelineSkeleton />
                </div>
              </WorkspaceGridItem>
            </WorkspaceGrid>
          </WorkspaceGridItem>
          <WorkspaceGridItem column="aside">
            <div className={`overflow-hidden ${workspaceCard}`}>
              <div className="space-y-3 p-4 sm:p-5">
                <SkeletonBar className="h-4 w-28" />
                {Array.from({ length: 3 }, (_, i) => (
                  <SkeletonBar key={i} className="h-3 w-full" />
                ))}
              </div>
            </div>
          </WorkspaceGridItem>
        </WorkspaceGrid>
      </WorkspaceGridItem>
    </WorkspaceGrid>
  );
}

/** Ledger index loading shell — static intro + matching content skeleton. */
export function LedgerPageSkeleton() {
  return (
    <AdminWorkspacePageLayout
      containerTier="full"
      intro={
        <AdminWorkspacePageIntro
          title="Ledger"
          subtitle="Financial event timeline — read-only audit of what happened. Does not change recommendations or cash calculations."
        />
      }
    >
      <LedgerContentSkeleton />
    </AdminWorkspacePageLayout>
  );
}

/** Financial preferences form sections placeholder. */
export function SettingsFinancialContentSkeleton() {
  return (
    <div className="space-y-6" aria-hidden>
      <div className={`space-y-4 p-4 sm:p-5 ${workspaceCard}`}>
        <SkeletonBar className="h-4 w-32" />
        <SkeletonBar className="h-3 w-full max-w-lg" />
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <SkeletonBar key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      </div>
      <div className={`space-y-4 p-4 sm:p-5 ${workspaceCard}`}>
        <SkeletonBar className="h-4 w-36" />
        <SkeletonBar className="h-3 w-full max-w-md" />
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="space-y-2">
            <SkeletonBar className="h-3 w-28" />
            <SkeletonBar className="h-10 w-full max-w-[10rem]" />
          </div>
        ))}
        <SkeletonBar className="h-10 w-full max-w-[12rem]" />
      </div>
    </div>
  );
}

/** Settings accounts list placeholder. */
export function SettingsAccountsContentSkeleton() {
  return (
    <div className="space-y-5 md:space-y-6" aria-hidden>
      <div className={`overflow-hidden ${workspaceCard}`}>
        <div className={workspaceSectionToolbar}>
          <SkeletonBar className="h-4 w-28" />
        </div>
        <div className="space-y-3 p-4 sm:p-5">
          <SkeletonBar className="h-12 w-full rounded-lg" />
        </div>
      </div>
      <div className={`overflow-hidden ${workspaceCard}`}>
        <div className={workspaceSectionToolbar}>
          <SkeletonBar className="h-4 w-36" />
        </div>
        <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:p-4">
          <SkeletonBar className="h-10 w-full max-w-sm rounded-lg" />
          <SkeletonBar className="h-10 w-32 rounded-lg" />
        </div>
        <ul
          className={`${workspaceInsetFlatList} divide-y divide-admin-border/45`}
        >
          {Array.from({ length: 4 }, (_, i) => (
            <li
              key={i}
              className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5"
            >
              <div className="min-w-0 space-y-2">
                <SkeletonBar className="h-4 w-32" />
                <SkeletonBar className="h-3 w-24" />
              </div>
              <SkeletonBar className="h-4 w-4 shrink-0 rounded" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Settings accounts loading shell. */
export function SettingsAccountsPageSkeleton() {
  return (
    <AdminWorkspacePageLayout
      containerTier="compact"
      intro={
        <AdminWorkspacePageIntro
          title="People & Accounts"
          subtitle="Transitional account administration — vendor setup lives on Vendors."
        />
      }
    >
      <SettingsAccountsContentSkeleton />
    </AdminWorkspacePageLayout>
  );
}
