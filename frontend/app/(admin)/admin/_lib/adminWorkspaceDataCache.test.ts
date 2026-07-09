import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('admin workspace data cache exposes coalescing helpers', () => {
  const source = readFileSync(
    new URL('./adminWorkspaceDataCache.ts', import.meta.url),
    'utf8',
  );
  assert.match(source, /inFlight/);
  assert.match(source, /getAdminShows/);
  assert.match(source, /getAdminWholesalerBalances/);
  assert.match(source, /getAdminPeriodPlan/);
  assert.match(source, /invalidateAdminWorkspaceData/);
  assert.match(source, /bindAdminWorkspaceDataInvalidation/);
});

test('invalidateAdminWorkspaceData clears cached entries', async () => {
  const mod = await import('./adminWorkspaceDataCache');
  mod.invalidateAdminWorkspaceData();
  assert.equal(mod.peekAdminShows(), null);
  assert.equal(mod.peekAdminWholesalerBalances(), null);
});
