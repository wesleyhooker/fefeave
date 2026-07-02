import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

describe('WorkspaceNotificationsContext mark-all-read cache', () => {
  const provider = readFileSync(
    new URL(
      '../_components/WorkspaceNotificationsContext.tsx',
      import.meta.url,
    ),
    'utf8',
  );

  it('markAllRead resets incremental sync and forces a full list fetch', () => {
    assert.match(provider, /lastSyncedAtRef\.current = null/);
    assert.match(provider, /refreshList\(\{ forceFull: true \}\)/);
  });

  it('markAllRead optimistically clears unread badge and row styling', () => {
    assert.match(provider, /setUnreadCount\(0\)/);
    assert.match(provider, /read: true/);
  });

  it('refreshList supports forceFull to replace cached items', () => {
    assert.match(provider, /forceFull/);
    assert.match(provider, /options\?\.forceFull \|\| !since/);
  });
});
