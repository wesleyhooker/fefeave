/**
 * Business Health index hero — Illustration Hero (Purchases family).
 *
 * Visual band: period date, headline, CTA row; illustration layered center/right on md+.
 * Cash tier: estimated cash + proof flow (two columns on md+).
 */

import { WORKSPACE_PAD_X } from '@/app/(admin)/admin/_lib/workspaceDesignTokens';

export const BH_HERO_SHELL = [
  'min-w-0 overflow-hidden rounded-workspace-xl',
  'border border-admin-border/90 bg-admin-surfaceElevated',
  'shadow-workspace-surface-warm',
].join(' ');

/** Top visual band — compact; no hero CTA row. */
export const BH_HERO_VISUAL_BAND = [
  'relative overflow-hidden bg-[#fdf0e4]',
  'md:h-[13.5rem] md:max-h-[13.5rem]',
  'lg:h-[14rem] lg:max-h-[14rem]',
  'xl:h-[14.5rem] xl:max-h-[14.5rem]',
].join(' ');

/** Left workflow column — natural stack (date, heading, helper, CTA). */
export const BH_HERO_COPY = [
  WORKSPACE_PAD_X,
  'relative z-20 min-w-0 self-start py-3',
  'sm:py-4',
  'md:max-w-[40%] md:py-4',
  'lg:max-w-[38%] lg:py-4 lg:pr-3',
].join(' ');

export const BH_HERO_DATE = 'text-sm font-semibold text-admin-actionPrimary';

export const BH_HERO_HEADING = [
  'mt-2 min-w-0 max-w-xs font-serif text-xl font-semibold leading-snug tracking-tight text-balance text-admin-ink',
  'sm:mt-3 sm:max-w-sm sm:text-2xl',
  'md:max-w-[17rem] md:text-[1.875rem]',
  'lg:max-w-[17rem] lg:text-[1.875rem]',
].join(' ');

export const BH_HERO_BODY =
  'mt-2 max-w-sm text-sm leading-relaxed text-admin-inkMuted md:max-w-[17rem]';

/**
 * Illustration layer — overlap band; art anchored bottom-right on md+.
 */
export const BH_HERO_ILLUSTRATION_LAYER = [
  'pointer-events-none absolute inset-y-0 right-0 hidden overflow-hidden',
  'md:flex md:items-end md:justify-end',
  'md:left-[38%]',
  'lg:left-[40%]',
  'xl:left-[42%]',
].join(' ');

/**
 * Scene art — max-height clamp tracks the shorter band (Purchases/Shows recipe).
 */
export const BH_HERO_ILLUSTRATION_IMAGE = [
  'block h-auto w-full max-w-full',
  'md:max-h-[12rem] md:min-w-[95%]',
  'lg:max-h-[13rem]',
  'xl:max-h-[13.5rem]',
  'object-contain object-right object-bottom',
  'translate-y-0.5',
].join(' ');

/** Cash tier — estimated cash + proof flow below visual band. */
export const BH_HERO_CASH_TIER = [
  WORKSPACE_PAD_X,
  'relative z-[1] border-t border-admin-border/80 bg-admin-surfaceElevated',
  'py-4 md:py-5',
].join(' ');

export const BH_HERO_CASH_GRID = [
  'grid md:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] md:gap-8',
].join(' ');

export const BH_HERO_ESTIMATED_CASH = [
  'border-b border-stone-200/70 pb-6',
  'md:border-b-0 md:border-r md:border-stone-200/70 md:pb-0 md:pr-8',
].join(' ');

export const BH_HERO_PROOF_COLUMN = 'pt-6 md:pt-0';

export const BH_HERO_PROOF_HEADING = 'text-sm font-semibold text-stone-900';
