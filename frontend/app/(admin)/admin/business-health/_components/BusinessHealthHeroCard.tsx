"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { WeekBounds } from "@/lib/weekRange";
import {
  WORKFLOW_BH_HERO_BODY,
  WORKFLOW_BH_HERO_HEADING,
} from "@/app/(admin)/admin/_lib/adminWorkflowCopy";
import { WorkspaceInlineError } from "@/app/(admin)/admin/_components/WorkspaceInlineError";
import { BusinessHealthHeroSkeleton } from "@/app/(admin)/admin/_components/AdminPageSkeletons";
import { fetchFinancialRecommendations } from "@/src/lib/api/financial-recommendations";
import {
  BH_HERO_BODY,
  BH_HERO_COPY,
  BH_HERO_DATE,
  BH_HERO_HEADING,
  BH_HERO_ILLUSTRATION_IMAGE,
  BH_HERO_ILLUSTRATION_LAYER,
  BH_HERO_SHELL,
  BH_HERO_VISUAL_BAND,
} from "../_lib/businessHealthHeroLayout";
import {
  BUSINESS_HEALTH_HERO_ILLUSTRATION_INTRINSIC,
  BUSINESS_HEALTH_HERO_ILLUSTRATION_SIZES,
  BUSINESS_HEALTH_HERO_ILLUSTRATION_SRC,
} from "../_lib/businessHealthHeroIllustration";
import { BusinessHealthHeroCashTier } from "./BusinessHealthHeroCashTier";

export function BusinessHealthHeroCard({
  weekBounds,
  reloadToken,
  onRequestSnapshotPanel,
}: {
  weekBounds: WeekBounds;
  reloadToken: number;
  onRequestSnapshotPanel?: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rec, setRec] = useState<Awaited<
    ReturnType<typeof fetchFinancialRecommendations>
  > | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const recommendations = await fetchFinancialRecommendations();
      setRec(recommendations);
    } catch (e) {
      setRec(null);
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, reloadToken]);

  if (loading) {
    return <BusinessHealthHeroSkeleton />;
  }

  if (error) {
    return (
      <WorkspaceInlineError
        title="Could not load business health summary"
        message={error}
        onRetry={() => void load()}
      />
    );
  }

  return (
    <section className={BH_HERO_SHELL} aria-label="Business health summary">
      <div className={BH_HERO_VISUAL_BAND}>
        <div className={BH_HERO_COPY}>
          <p className={BH_HERO_DATE}>{weekBounds.labelLong}</p>
          <h2 className={BH_HERO_HEADING}>{WORKFLOW_BH_HERO_HEADING}</h2>
          <p className={BH_HERO_BODY}>{WORKFLOW_BH_HERO_BODY}</p>
        </div>

        <div className={BH_HERO_ILLUSTRATION_LAYER} aria-hidden>
          <Image
            src={BUSINESS_HEALTH_HERO_ILLUSTRATION_SRC}
            alt=""
            width={BUSINESS_HEALTH_HERO_ILLUSTRATION_INTRINSIC.width}
            height={BUSINESS_HEALTH_HERO_ILLUSTRATION_INTRINSIC.height}
            priority
            sizes={BUSINESS_HEALTH_HERO_ILLUSTRATION_SIZES}
            className={BH_HERO_ILLUSTRATION_IMAGE}
          />
        </div>
      </div>

      {rec ? (
        <BusinessHealthHeroCashTier
          rec={rec}
          onRequestSnapshotPanel={onRequestSnapshotPanel}
        />
      ) : null}
    </section>
  );
}
