"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getCurrentWeekBounds } from "@/lib/weekRange";
import { useAdminShows } from "@/app/(admin)/admin/_components/AdminWorkspaceDataProvider";
import { ShowsTableSkeleton } from "@/app/(admin)/admin/_components/AdminPageSkeletons";
import { AdminWorkspacePageLayout } from "@/app/(admin)/admin/_components/AdminWorkspacePageLayout";
import { WORKSPACE_TOP_LEVEL_PAGE_HEADERS } from "@/app/(admin)/admin/_lib/workspaceTopLevelPageHeaders";
import { WorkspaceInlineError } from "@/app/(admin)/admin/_components/WorkspaceInlineError";
import {
  fetchShowFinancialSummariesByShowIds,
  type ShowFinancialSummary,
} from "@/app/(admin)/admin/_lib/showFinancialSummary";
import { WorkspacePageWithRightPanel } from "@/app/(admin)/admin/_components/WorkspacePageWithRightPanel";
import { mapShowToViewModel, type ShowViewModel } from "@/src/lib/api/shows";
import { ShowsBrandRail } from "./_components/ShowsBrandRail";
import { ShowsPastWeeksSection } from "./_components/ShowsPastWeeksSection";
import { ShowsCurrentPeriodSection } from "./_components/ShowsCurrentPeriodSection";
import { ShowsUnscheduledSection } from "./_components/ShowsUnscheduledSection";
import { ShowsUpcomingWeeksSection } from "./_components/ShowsUpcomingWeeksSection";
import {
  SHOWS_INDEX_LAYOUT_MAIN,
  SHOWS_INDEX_LAYOUT_ROW,
} from "./showsIndexLayout";
import { buildWeekStructure } from "./weekStructure";
import { findNextUpcomingShow } from "./_lib/findNextUpcomingShow";
import {
  collectInitialProfitScopeIds,
  collectPastProfitScopeIds,
} from "./_lib/showsProfitScope";
import { ShowCreateForm } from "./new/ShowCreateForm";
import { showCloseOutHref } from "@/app/(admin)/admin/_lib/showRoutes";
import {
  WORKFLOW_LOG_SHOW_PANEL_SUBTITLE,
  WORKFLOW_LOG_SHOW_PANEL_TITLE,
} from "../_lib/adminWorkflowCopy";

/** How long the closed-show row keeps its temporary success treatment. */
const CLOSED_SHOW_ROW_SUCCESS_MS = 3000;

export default function AdminShowsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    shows: cachedShows,
    loading: showsLoading,
    error: showsError,
    refresh: refreshShows,
  } = useAdminShows();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const openLogShowPanel = useCallback(() => {
    setIsCreateOpen(true);
  }, []);

  useEffect(() => {
    if (searchParams.get("log") !== "1") return;
    setIsCreateOpen(true);
    router.replace("/admin/shows", { scroll: false });
  }, [searchParams, router]);

  const currentWeek = useMemo(() => getCurrentWeekBounds(), []);
  const [summaries, setSummaries] = useState<
    Record<string, ShowFinancialSummary>
  >({});
  const [profitsLoading, setProfitsLoading] = useState(false);
  const [profitsError, setProfitsError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [highlightShowId, setHighlightShowId] = useState<string | null>(null);
  const pastProfitsLoadedRef = useRef(false);

  const rows = useMemo<ShowViewModel[]>(() => {
    if (cachedShows == null) return [];
    return cachedShows.map(mapShowToViewModel);
  }, [cachedShows]);

  const { currentShows, pastBlocks, futureBlocks, unscheduled } = useMemo(
    () => buildWeekStructure(rows, currentWeek.startStr),
    [rows, currentWeek.startStr],
  );

  const initialProfitIds = useMemo(
    () =>
      collectInitialProfitScopeIds({
        currentShows,
        futureBlocks,
        unscheduled,
      }),
    [currentShows, futureBlocks, unscheduled],
  );

  useEffect(() => {
    if (searchParams.get("closed") !== "1") return;
    const highlight = searchParams.get("highlight");
    if (highlight) setHighlightShowId(highlight);
    setReloadToken((v) => v + 1);
    pastProfitsLoadedRef.current = false;
    router.replace("/admin/shows", { scroll: false });
  }, [searchParams, router]);

  useEffect(() => {
    if (!highlightShowId) return;
    const t = window.setTimeout(
      () => setHighlightShowId(null),
      CLOSED_SHOW_ROW_SUCCESS_MS,
    );
    return () => window.clearTimeout(t);
  }, [highlightShowId]);

  useEffect(() => {
    if (showsLoading || cachedShows == null) return;
    let cancelled = false;
    setProfitsLoading(true);
    setProfitsError(null);
    pastProfitsLoadedRef.current = false;

    const ids =
      initialProfitIds.length > 0 ? initialProfitIds : rows.map((s) => s.id);

    void fetchShowFinancialSummariesByShowIds(ids)
      .then((next) => {
        if (!cancelled) setSummaries(next);
      })
      .catch((err) => {
        if (!cancelled) {
          setProfitsError(err instanceof Error ? err.message : String(err));
        }
      })
      .finally(() => {
        if (!cancelled) setProfitsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [showsLoading, cachedShows, initialProfitIds, rows, reloadToken]);

  const loadPastProfits = useCallback(() => {
    if (pastProfitsLoadedRef.current || pastBlocks.length === 0) return;
    pastProfitsLoadedRef.current = true;
    const pastIds = collectPastProfitScopeIds(pastBlocks);
    if (pastIds.length === 0) return;

    void fetchShowFinancialSummariesByShowIds(pastIds).then((next) => {
      setSummaries((prev) => ({ ...prev, ...next }));
    });
  }, [pastBlocks]);

  const upcomingShow = useMemo(() => findNextUpcomingShow(rows), [rows]);
  const loading = showsLoading && cachedShows == null;
  const error = showsLoading ? null : (showsError ?? profitsError);

  if (loading) {
    return <ShowsTableSkeleton />;
  }

  return (
    <WorkspacePageWithRightPanel
      open={isCreateOpen}
      onClose={() => setIsCreateOpen(false)}
      title={WORKFLOW_LOG_SHOW_PANEL_TITLE}
      panelSubtitle={WORKFLOW_LOG_SHOW_PANEL_SUBTITLE}
      panel={
        <ShowCreateForm
          variant="drawer"
          onSuccess={(show) => {
            setIsCreateOpen(false);
            router.push(showCloseOutHref(show.id));
          }}
          onCancel={() => setIsCreateOpen(false)}
        />
      }
    >
      <AdminWorkspacePageLayout
        containerTier="full"
        pageHeader={WORKSPACE_TOP_LEVEL_PAGE_HEADERS.shows}
      >
        {error != null ? (
          <WorkspaceInlineError
            title="Could not load shows."
            message={error}
            onRetry={() => {
              pastProfitsLoadedRef.current = false;
              setReloadToken((v) => v + 1);
              void refreshShows(true);
            }}
            className="mb-4"
          />
        ) : null}

        {error == null ? (
          <div className={SHOWS_INDEX_LAYOUT_ROW}>
            <div className={SHOWS_INDEX_LAYOUT_MAIN}>
              <ShowsCurrentPeriodSection
                periodBounds={currentWeek}
                currentShows={currentShows}
                summaries={summaries}
                isCreateOpen={isCreateOpen}
                onLogShow={openLogShowPanel}
                highlightShowId={highlightShowId}
              />
              {futureBlocks.length > 0 ? (
                <ShowsUpcomingWeeksSection
                  futureBlocks={futureBlocks}
                  summaries={summaries}
                  highlightShowId={highlightShowId}
                />
              ) : null}
              {pastBlocks.length > 0 ? (
                <ShowsPastWeeksSection
                  pastBlocks={pastBlocks}
                  summaries={summaries}
                  highlightShowId={highlightShowId}
                  onPastSectionOpen={loadPastProfits}
                />
              ) : null}
              {unscheduled.length > 0 ? (
                <ShowsUnscheduledSection
                  unscheduled={unscheduled}
                  summaries={summaries}
                />
              ) : null}
            </div>

            <ShowsBrandRail
              upcomingShow={upcomingShow}
              closedPeriodCount={pastBlocks.length}
              hasUpcomingPeriods={futureBlocks.length > 0}
            />
          </div>
        ) : null}
      </AdminWorkspacePageLayout>
    </WorkspacePageWithRightPanel>
  );
}
