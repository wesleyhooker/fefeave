import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { showCreateFinancialsRecoveryTarget } from './showCreateRecovery';
import { showFinancialsRecoveryHref } from '@/app/(admin)/admin/_lib/showRoutes';

test('showFinancialsRecoveryHref includes recovery query and close-out hash', () => {
  assert.equal(
    showFinancialsRecoveryHref('show-abc'),
    '/admin/shows/show-abc?financialsFailed=1#show-close-out',
  );
});

test('showCreateFinancialsRecoveryTarget delegates to showFinancialsRecoveryHref', () => {
  assert.equal(
    showCreateFinancialsRecoveryTarget('show-abc'),
    showFinancialsRecoveryHref('show-abc'),
  );
});

test('ShowCreateForm handles financials failure separately from create failure', () => {
  const source = readFileSync(
    fileURLToPath(new URL('../new/ShowCreateForm.tsx', import.meta.url)),
    'utf8',
  );
  assert.match(source, /showCreateFinancialsRecoveryTarget/);
  assert.match(source, /catch \(financialsErr\)/);
  assert.match(source, /onCancel\?\.\(\)/);
});

test('ShowDetailView shows financials recovery banner from query param', () => {
  const source = readFileSync(
    fileURLToPath(new URL('../[id]/ShowDetailView.tsx', import.meta.url)),
    'utf8',
  );
  assert.match(source, /financialsFailed/);
  assert.match(source, /WORKFLOW_LOG_SHOW_FINANCIALS_FAILED_TITLE/);
});
