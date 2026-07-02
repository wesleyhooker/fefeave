import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const setAsidePath = fileURLToPath(
  new URL('./SetAsideEntriesPanel.tsx', import.meta.url),
);
const executionPath = fileURLToPath(
  new URL('./ExecutionTrackingSection.tsx', import.meta.url),
);

test('SetAsideEntriesPanel surfaces void API failures', () => {
  const source = readFileSync(setAsidePath, 'utf8');
  assert.match(source, /setVoidError/);
  assert.match(source, /WORKFLOW_BH_VOID_SET_ASIDE_ERROR_TITLE/);
  assert.match(source, /throw err/);
});

test('ExecutionTrackingSection surfaces void owner payout failures', () => {
  const source = readFileSync(executionPath, 'utf8');
  assert.match(source, /setVoidOwnerError/);
  assert.match(source, /WORKFLOW_BH_VOID_OWNER_PAYOUT_ERROR_TITLE/);
  assert.match(source, /throw e/);
});
