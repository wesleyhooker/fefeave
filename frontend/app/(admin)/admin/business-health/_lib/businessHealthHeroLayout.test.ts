import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('Business Health hero uses overlapping contain illustration layer', () => {
  const layout = readFileSync(
    new URL('./businessHealthHeroLayout.ts', import.meta.url),
    'utf8',
  );
  const illustration = readFileSync(
    new URL('./businessHealthHeroIllustration.ts', import.meta.url),
    'utf8',
  );
  const hero = readFileSync(
    new URL('../_components/BusinessHealthHeroCard.tsx', import.meta.url),
    'utf8',
  );

  assert.match(layout, /BH_HERO_ILLUSTRATION_LAYER/);
  assert.match(layout, /md:flex md:items-end md:justify-end/);
  assert.match(layout, /md:h-\[13\.5rem\]/);
  assert.match(layout, /lg:h-\[14rem\]/);
  assert.match(layout, /xl:h-\[14\.5rem\]/);
  assert.match(layout, /md:left-\[38%\]/);
  assert.match(
    layout,
    /BH_HERO_ILLUSTRATION_IMAGE[\s\S]*'block h-auto w-full max-w-full'/,
  );
  assert.match(layout, /md:max-h-\[12rem\]/);
  assert.match(layout, /md:min-w-\[95%\]/);
  assert.match(layout, /object-contain object-right object-bottom/);
  assert.match(layout, /translate-y-0\.5/);
  assert.doesNotMatch(layout, /object-cover/);
  assert.doesNotMatch(layout, /md:items-stretch/);
  assert.match(layout, /relative z-20/);
  assert.match(layout, /text-admin-actionPrimary/);
  assert.doesNotMatch(layout, /md:justify-between/);
  assert.match(
    illustration,
    /\/images\/business-health\/business-health-hero\.png/,
  );
  assert.doesNotMatch(illustration, /business-health-hero-cropped\.png/);
  assert.match(illustration, /width: 857/);
  assert.match(illustration, /height: 694/);
  assert.match(illustration, /62vw/);
  assert.match(hero, /BH_HERO_ILLUSTRATION_LAYER/);
  assert.match(hero, /BUSINESS_HEALTH_HERO_ILLUSTRATION_INTRINSIC\.width/);
  assert.doesNotMatch(hero, /\bfill\b/);
});

test('Business Health hero focuses on cash summary without adjust plan CTA', () => {
  const hero = readFileSync(
    new URL('../_components/BusinessHealthHeroCard.tsx', import.meta.url),
    'utf8',
  );
  const copy = readFileSync(
    new URL('../../_lib/adminWorkflowCopy.ts', import.meta.url),
    'utf8',
  );
  const layout = readFileSync(
    new URL('./businessHealthHeroLayout.ts', import.meta.url),
    'utf8',
  );
  const cashTier = readFileSync(
    new URL('../_components/BusinessHealthHeroCashTier.tsx', import.meta.url),
    'utf8',
  );

  assert.match(copy, /WORKFLOW_BH_HERO_HEADING = "This week's money plan\."/);
  assert.match(
    copy,
    /WORKFLOW_BH_HERO_BODY[\s\S]*See what's ready to save, reinvest, and take home\./,
  );
  assert.match(copy, /WORKFLOW_BH_HERO_ADJUST_PLAN = 'Adjust plan'/);
  assert.match(hero, /WORKFLOW_BH_HERO_HEADING/);
  assert.match(hero, /WORKFLOW_BH_HERO_BODY/);
  assert.doesNotMatch(hero, /WORKFLOW_BH_HERO_ADJUST_PLAN/);
  assert.doesNotMatch(copy, /WORKFLOW_BH_HERO_SET_PERIOD_PLAN/);
  assert.doesNotMatch(copy, /WORKFLOW_BH_HERO_REVIEW_PLAN/);
  assert.doesNotMatch(hero, /SETTINGS_FINANCIAL_HREF/);
  assert.doesNotMatch(hero, /workspaceActionPrimaryMd/);
  assert.doesNotMatch(hero, /#execution-tracking/);
  assert.doesNotMatch(hero, /WORKFLOW_BH_FINANCIAL_PREFERENCES/);
  assert.doesNotMatch(hero, /workspaceActionSecondaryMd/);
  assert.doesNotMatch(hero, /WorkspaceSidePanelTrigger/);
  assert.doesNotMatch(hero, /WORKFLOW_BH_RECORD_TAX_SET_ASIDE/);
  assert.doesNotMatch(hero, /WORKFLOW_BH_RECORD_REINVESTMENT/);
  assert.doesNotMatch(hero, /WORKFLOW_OWNER_RECORD_PAYOUT_LABEL/);
  assert.match(hero, /BusinessHealthHeroCashTier/);
  assert.doesNotMatch(hero, /ShowsHeroStatCell/);
  assert.doesNotMatch(hero, /WORKFLOW_BH_HERO_STRATEGY_LABEL/);
  assert.doesNotMatch(hero, /WORKFLOW_BH_HERO_CLOSED_PROFIT_LABEL/);
  assert.doesNotMatch(hero, /WORKFLOW_BH_HERO_REMAINING_LABEL/);
  assert.doesNotMatch(hero, /getOwnerSelfPayWeeklyPayout/);
  assert.doesNotMatch(hero, /pickBusinessHealthHeroAction/);
  assert.doesNotMatch(hero, /BH_HERO_BODY_COPY/);
  assert.doesNotMatch(hero, /BH_HERO_CTA_COPY/);

  assert.match(cashTier, /WORKFLOW_BH_UPDATE_SNAPSHOT/);
  assert.match(cashTier, /WORKFLOW_BH_ESTIMATED_CASH_LABEL/);
  assert.match(cashTier, /WORKFLOW_BH_CASH_FLOW_HEADING/);
  assert.match(cashTier, /id="cash-check-in"/);
  assert.doesNotMatch(cashTier, /WORKFLOW_BH_HERO_STRATEGY_LABEL/);
  assert.doesNotMatch(cashTier, /strategyDisplayLabel/);

  assert.doesNotMatch(layout, /BH_HERO_COPY_HEADER/);
  assert.doesNotMatch(layout, /md:justify-between/);
  assert.match(layout, /BH_HERO_CASH_TIER/);
  assert.match(layout, /BH_HERO_CASH_GRID/);
  assert.doesNotMatch(layout, /BH_HERO_STATS_GRID/);
});

test('Business Health page subtitle and plan header use shared copy', () => {
  const copy = readFileSync(
    new URL('../../_lib/adminWorkflowCopy.ts', import.meta.url),
    'utf8',
  );
  const execution = readFileSync(
    new URL('../ExecutionTrackingSection.tsx', import.meta.url),
    'utf8',
  );
  const headers = readFileSync(
    new URL('../../_lib/workspaceTopLevelPageHeaders.ts', import.meta.url),
    'utf8',
  );

  assert.match(
    copy,
    /WORKFLOW_BUSINESS_HEALTH_SUBTITLE[\s\S]*Track cash, set-asides, and owner payout for the current period\./,
  );
  assert.match(headers, /WORKFLOW_BUSINESS_HEALTH_SUBTITLE/);
  assert.match(execution, /WORKFLOW_BH_THIS_PERIOD_PLAN_HEADING/);
  assert.match(execution, /WORKFLOW_OWNER_USING_STRATEGY_PREFIX/);
  assert.match(execution, /WORKFLOW_OWNER_USING_STRATEGY_SUFFIX/);
  assert.match(execution, /WORKFLOW_BH_PERIOD_PLAN_NO_TARGETS_NOTE/);
  assert.match(execution, /WORKFLOW_BH_HERO_ADJUST_PLAN/);
  assert.doesNotMatch(execution, /WORKFLOW_BH_MANAGE_PREFS/);
  assert.doesNotMatch(execution, /hasTargets && payout/);
  assert.match(execution, /workspaceActionSecondaryMd/);
  assert.match(execution, /SETTINGS_FINANCIAL_HREF/);
  assert.match(execution, /AdjustmentsHorizontalIcon/);
  assert.match(execution, /setAsideHistoryHref/);
  assert.match(execution, /WORKFLOW_BH_COL_PLAN_ITEM/);
  assert.doesNotMatch(execution, /WORKFLOW_BH_COL_PROGRESS/);
  assert.match(execution, /toolbar/);
  assert.doesNotMatch(execution, /WORKFLOW_BH_COL_STATUS/);
  assert.doesNotMatch(execution, /WORKFLOW_BH_PLAN_WATERFALL_TITLE/);
  assert.doesNotMatch(execution, /strategyDescription/);
  assert.doesNotMatch(execution, /WORKFLOW_BH_PERIOD_PLAN_PREFERENCES_LINK/);
  assert.match(copy, /WORKFLOW_BH_RECORD_PLAN_ITEM = 'Record'/);
  assert.match(execution, /WORKFLOW_BH_RECORD_PLAN_ITEM/);
  assert.doesNotMatch(execution, /WORKFLOW_BH_RECORD_TAX_SET_ASIDE/);
  assert.doesNotMatch(execution, /WORKFLOW_BH_RECORD_REINVESTMENT/);
  assert.doesNotMatch(execution, /WORKFLOW_OWNER_RECORD_PAYOUT_LABEL/);
  assert.doesNotMatch(execution, /WORKFLOW_BH_VIEW_PAYOUT_HISTORY/);
  assert.match(
    execution,
    /<span className="sr-only">\s*\{WORKFLOW_BH_COL_ACTION\}/,
  );
  assert.match(execution, /PLAN_ROW_PROGRESS_WIDTH/);
  assert.match(execution, /w-\[12rem\]/);
});
