import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

describe('right panel host keeps page chrome above work-surface scrim', () => {
  const host = readFileSync(
    new URL('../_components/WorkspacePageWithRightPanel.tsx', import.meta.url),
    'utf8',
  );
  const layout = readFileSync(
    new URL('../_components/AdminWorkspacePageLayout.tsx', import.meta.url),
    'utf8',
  );
  const regions = readFileSync(
    new URL('./workspacePageRegions.ts', import.meta.url),
    'utf8',
  );

  it('WorkspacePageWithRightPanel provides host context without full-column scrim', () => {
    assert.match(host, /WorkspaceRightPanelHostProvider/);
    assert.doesNotMatch(host, /workspaceHostPageMainScrim/);
    assert.doesNotMatch(
      host,
      /absolute inset-0 hidden cursor-default bg-stone-900/,
    );
  });

  it('AdminWorkspacePageLayout renders scrim on work surface only when hosted', () => {
    assert.match(layout, /useWorkspaceRightPanelHost/);
    assert.match(layout, /workspaceHostPageWorkSurfaceHost/);
    assert.match(layout, /workspaceHostPageMainScrim/);
    assert.match(layout, /rightPanelHost\.open/);
  });

  it('work surface host region token exists', () => {
    assert.match(regions, /workspaceHostPageWorkSurfaceHost/);
  });
});
