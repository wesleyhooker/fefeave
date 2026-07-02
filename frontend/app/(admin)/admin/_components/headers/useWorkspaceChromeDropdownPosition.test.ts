import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { computeWorkspaceChromeDropdownStyle } from './useWorkspaceChromeDropdownPosition';

describe('computeWorkspaceChromeDropdownStyle', () => {
  it('anchors below the trigger with right-edge alignment', () => {
    const rect = {
      top: 48,
      bottom: 88,
      left: 900,
      right: 940,
      width: 40,
      height: 40,
    } as DOMRect;

    const style = computeWorkspaceChromeDropdownStyle(rect, 1280);

    assert.equal(style.position, 'fixed');
    assert.equal(style.top, 94);
    assert.equal(style.left, 588);
    assert.equal(style.width, 352);
  });

  it('clamps within viewport padding on narrow viewports', () => {
    const rect = {
      top: 48,
      bottom: 88,
      left: 300,
      right: 340,
      width: 40,
      height: 40,
    } as DOMRect;

    const style = computeWorkspaceChromeDropdownStyle(rect, 360);

    assert.equal(style.left, 16);
    assert.equal(style.width, 328);
  });
});
