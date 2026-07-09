import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('ExecutionTrackingSection accepts period plan props from parent', () => {
  const source = readFileSync(
    new URL('./ExecutionTrackingSection.tsx', import.meta.url),
    'utf8',
  );
  assert.match(source, /weeklyPayout: weeklyPayoutProp/);
  assert.match(source, /allocations: allocationsProp/);
  assert.match(source, /hasExternalPlan/);
  assert.match(source, /usePeriodPlan/);
});

test('BusinessHealthPageContent passes period plan props to execution section', () => {
  const source = readFileSync(
    new URL('./BusinessHealthPageContent.tsx', import.meta.url),
    'utf8',
  );
  assert.match(source, /weeklyPayout=\{weeklyPayout\}/);
  assert.match(source, /allocations=\{allocations\}/);
  assert.match(source, /getOwnerActivityPage\(50, true\)/);
});
