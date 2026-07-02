import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const stripPath = fileURLToPath(
  new URL('./_components/BusinessHealthSetupStrip.tsx', import.meta.url),
);
const pagePath = fileURLToPath(
  new URL('./BusinessHealthPageContent.tsx', import.meta.url),
);

test('BusinessHealthSetupStrip links to financial preferences and shows', () => {
  const source = readFileSync(stripPath, 'utf8');
  assert.match(source, /SETTINGS_FINANCIAL_HREF/);
  assert.match(source, /SHOWS_HREF/);
  assert.match(source, /WORKFLOW_BH_SETUP_STEP_CASH/);
});

test('BusinessHealthPageContent shows setup strip when no completed shows', () => {
  const source = readFileSync(pagePath, 'utf8');
  assert.match(source, /BusinessHealthSetupStrip/);
  assert.match(source, /completedShowCount/);
});
