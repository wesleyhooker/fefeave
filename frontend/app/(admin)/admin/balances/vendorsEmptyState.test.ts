import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const tablePath = fileURLToPath(
  new URL('./BalancesTable.tsx', import.meta.url),
);
const sectionPath = fileURLToPath(
  new URL('./VendorsTableSection.tsx', import.meta.url),
);

test('BalancesTable wires vendor empty CTAs when onNewVendor is provided', () => {
  const source = readFileSync(tablePath, 'utf8');
  assert.match(source, /onNewVendor/);
  assert.match(source, /WORKFLOW_NEW_VENDOR_TRIGGER_LABEL/);
  assert.match(source, /SHOWS_HREF/);
});

test('VendorsTableSection passes onNewVendor through to BalancesTable', () => {
  const source = readFileSync(sectionPath, 'utf8');
  assert.match(source, /onNewVendor={onNewVendor}/);
});
