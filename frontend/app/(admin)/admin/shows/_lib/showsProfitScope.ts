import type { ShowViewModel } from '@/src/lib/api/shows';
import type { WeekBlock } from '../weekStructure';

function uniqueShowIds(shows: readonly ShowViewModel[]): string[] {
  return [...new Set(shows.map((s) => s.id).filter(Boolean))];
}

/** IDs for current period, upcoming weeks, and unscheduled — skip past weeks on initial load. */
export function collectInitialProfitScopeIds(args: {
  currentShows: readonly ShowViewModel[];
  futureBlocks: readonly WeekBlock[];
  unscheduled: readonly ShowViewModel[];
}): string[] {
  const ids: string[] = [];
  ids.push(...uniqueShowIds(args.currentShows));
  for (const block of args.futureBlocks) {
    ids.push(...uniqueShowIds(block.shows));
  }
  ids.push(...uniqueShowIds(args.unscheduled));
  return [...new Set(ids)];
}

export function collectPastProfitScopeIds(
  pastBlocks: readonly WeekBlock[],
): string[] {
  const ids: string[] = [];
  for (const block of pastBlocks) {
    ids.push(...uniqueShowIds(block.shows));
  }
  return [...new Set(ids)];
}
