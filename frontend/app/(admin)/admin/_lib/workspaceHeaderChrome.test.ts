import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

describe('WorkspaceHeaderChrome profile menu', () => {
  const chrome = readFileSync(
    new URL(
      '../_components/headers/WorkspaceHeaderChrome.tsx',
      import.meta.url,
    ),
    'utf8',
  );
  const ui = readFileSync(
    new URL('../_components/workspaceUi.ts', import.meta.url),
    'utf8',
  );
  const copy = readFileSync(
    new URL('./adminWorkflowCopy.ts', import.meta.url),
    'utf8',
  );

  it('portals profile menu with shared chrome dropdown positioning', () => {
    assert.match(chrome, /createPortal/);
    assert.match(chrome, /document\.body/);
    assert.match(chrome, /useWorkspaceChromeDropdownPosition/);
    assert.match(chrome, /WORKSPACE_CHROME_PROFILE_DROPDOWN_MAX_WIDTH_PX/);
    assert.match(chrome, /workspaceChromeDropdownLayer/);
    assert.doesNotMatch(chrome, /absolute right-0 top-full z-50/);
  });

  it('uses white-panel profile tokens instead of sidebar menu tokens', () => {
    assert.match(ui, /workspaceChromeProfileMenuRolePill/);
    assert.match(ui, /workspaceChromeProfileMenuItem/);
    assert.match(ui, /workspaceChromeProfileMenuShell/);
    assert.match(ui, /workspaceChromeProfileMenuIdentity/);
    assert.match(ui, /shadow-workspace-surface-warm/);
    assert.match(ui, /fefe-warm-sand/);
    assert.match(chrome, /workspaceChromeProfileMenuRolePill/);
    assert.match(chrome, /workspaceChromeProfileMenuItem/);
    assert.match(chrome, /workspaceChromeProfileMenuIdentity/);
    assert.match(chrome, /workspaceChromeProfileMenuActions/);
    assert.doesNotMatch(chrome, /workspaceSidebarRolePill/);
    assert.doesNotMatch(chrome, /workspaceSidebarSignOut/);
  });

  it('includes return to website and keeps settings gear separate', () => {
    assert.match(
      copy,
      /WORKFLOW_CHROME_RETURN_TO_WEBSITE = 'Return to website'/,
    );
    assert.match(chrome, /WORKFLOW_CHROME_RETURN_TO_WEBSITE/);
    assert.match(chrome, /href="\/"/);
    assert.match(chrome, /SETTINGS_HREF/);
    assert.match(chrome, /Cog6ToothIcon/);
  });

  it('closes profile menu on Escape and route change', () => {
    assert.match(chrome, /event\.key === "Escape"/);
    assert.match(chrome, /usePathname/);
    assert.match(chrome, /menuRef\.current\?\.contains\(target\)/);
  });
});
