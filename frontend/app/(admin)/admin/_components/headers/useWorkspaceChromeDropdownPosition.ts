'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
  type CSSProperties,
  type RefObject,
} from 'react';

const VIEWPORT_PADDING_PX = 16;
const GAP_PX = 6;
/** Matches `sm:w-[min(22rem,calc(100vw-2rem))]` on the notifications menu. */
export const WORKSPACE_CHROME_NOTIFICATIONS_DROPDOWN_MAX_WIDTH_PX = 352;
/** Matches profile menu `w-[min(18rem,calc(100vw-2rem))]`. */
export const WORKSPACE_CHROME_PROFILE_DROPDOWN_MAX_WIDTH_PX = 288;

export function computeWorkspaceChromeDropdownStyle(
  rect: DOMRect,
  viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1280,
  maxWidthPx = WORKSPACE_CHROME_NOTIFICATIONS_DROPDOWN_MAX_WIDTH_PX,
): CSSProperties {
  const maxWidth = Math.min(
    maxWidthPx,
    viewportWidth - VIEWPORT_PADDING_PX * 2,
  );

  const top = rect.bottom + GAP_PX;
  let left = rect.right - maxWidth;
  left = Math.max(
    VIEWPORT_PADDING_PX,
    Math.min(left, viewportWidth - maxWidth - VIEWPORT_PADDING_PX),
  );

  return {
    position: 'fixed',
    top,
    left,
    width: maxWidth,
    maxHeight: `min(28rem, calc(100dvh - ${top + 24}px))`,
  };
}

/**
 * Fixed viewport position for a chrome dropdown anchored to a header trigger.
 * Updates on scroll (capture) and resize while open.
 */
export function useWorkspaceChromeDropdownPosition(
  triggerRef: RefObject<HTMLElement | null>,
  open: boolean,
  options?: { maxWidthPx?: number },
): CSSProperties | null {
  const maxWidthPx =
    options?.maxWidthPx ?? WORKSPACE_CHROME_NOTIFICATIONS_DROPDOWN_MAX_WIDTH_PX;

  const [style, setStyle] = useState<CSSProperties | null>(null);

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    setStyle(
      computeWorkspaceChromeDropdownStyle(
        el.getBoundingClientRect(),
        undefined,
        maxWidthPx,
      ),
    );
  }, [triggerRef, maxWidthPx]);

  useLayoutEffect(() => {
    if (!open) {
      setStyle(null);
      return;
    }
    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const onUpdate = () => updatePosition();
    window.addEventListener('scroll', onUpdate, true);
    window.addEventListener('resize', onUpdate);

    return () => {
      window.removeEventListener('scroll', onUpdate, true);
      window.removeEventListener('resize', onUpdate);
    };
  }, [open, updatePosition]);

  return style;
}
