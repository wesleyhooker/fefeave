"use client";

import {
  ArrowRightOnRectangleIcon,
  Cog6ToothIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LogoutForm } from "@/app/_components/auth/LogoutForm";
import { SETTINGS_HREF } from "../../_lib/adminSidebarNav";
import { WORKFLOW_CHROME_RETURN_TO_WEBSITE } from "../../_lib/adminWorkflowCopy";
import {
  workspaceActionIconMd,
  workspaceChromeDropdownLayer,
  workspaceChromeHover,
  workspaceChromeProfileMenuActions,
  workspaceChromeProfileMenuIdentity,
  workspaceChromeProfileMenuIdentityLabel,
  workspaceChromeProfileMenuItem,
  workspaceChromeProfileMenuRolePill,
  workspaceChromeProfileMenuShell,
  workspaceSidebarAvatar,
} from "../workspaceUi";
import { WorkspaceNotificationsMenu } from "./WorkspaceNotificationsMenu";
import {
  useWorkspaceChromeDropdownPosition,
  WORKSPACE_CHROME_PROFILE_DROPDOWN_MAX_WIDTH_PX,
} from "./useWorkspaceChromeDropdownPosition";

const PROFILE_MENU_ID = "workspace-profile-menu";
const PROFILE_TRIGGER_ID = "workspace-profile-menu-trigger";

function headerAvatarInitial(email: string | null): string {
  const s = email?.trim();
  if (!s) return "?";
  const alnum = s.match(/[a-zA-Z0-9]/);
  return (alnum?.[0] ?? s[0]).toUpperCase();
}

function ChromeIconLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-admin-inkMuted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-actionPrimary/45 ${workspaceChromeHover}`}
      aria-label={label}
    >
      {children}
    </Link>
  );
}

function WorkspaceProfileMenu({
  email,
  roles,
}: {
  email: string | null;
  roles: string[];
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuStyle = useWorkspaceChromeDropdownPosition(triggerRef, open, {
    maxWidthPx: WORKSPACE_CHROME_PROFILE_DROPDOWN_MAX_WIDTH_PX,
  });
  const displayLine = email?.trim() || "Signed in";

  const closeMenu = useCallback(() => setOpen(false), []);

  useEffect(() => {
    closeMenu();
  }, [pathname, closeMenu]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      const target = event.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      closeMenu();
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [closeMenu]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeMenu();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, closeMenu]);

  const menuPanel = (
    <div
      ref={menuRef}
      id={PROFILE_MENU_ID}
      role="menu"
      aria-labelledby={PROFILE_TRIGGER_ID}
      className={`${workspaceChromeDropdownLayer} ${workspaceChromeProfileMenuShell}`}
      style={menuStyle ?? undefined}
    >
      <div className={workspaceChromeProfileMenuIdentity}>
        <p className={workspaceChromeProfileMenuIdentityLabel}>{displayLine}</p>
        {roles.length > 0 ? (
          <div
            className="mt-2.5 flex flex-wrap gap-1.5"
            aria-label="Your roles"
          >
            {roles.map((role) => (
              <span key={role} className={workspaceChromeProfileMenuRolePill}>
                {role}
              </span>
            ))}
          </div>
        ) : null}
      </div>
      <div className={workspaceChromeProfileMenuActions}>
        <Link
          href="/"
          role="menuitem"
          onClick={closeMenu}
          className={workspaceChromeProfileMenuItem}
        >
          {WORKFLOW_CHROME_RETURN_TO_WEBSITE}
        </Link>
        <LogoutForm
          buttonClassName={workspaceChromeProfileMenuItem}
          onSubmit={closeMenu}
        >
          <ArrowRightOnRectangleIcon
            className={workspaceActionIconMd}
            aria-hidden
          />
          <span>Sign out</span>
        </LogoutForm>
      </div>
    </div>
  );

  return (
    <div className="relative shrink-0" ref={triggerRef}>
      <button
        type="button"
        id={PROFILE_TRIGGER_ID}
        onClick={() => setOpen((value) => !value)}
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-actionPrimary/45 ${workspaceChromeHover}`}
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={open ? PROFILE_MENU_ID : undefined}
        aria-label="Account menu"
      >
        <span
          className={`${workspaceSidebarAvatar} h-8 w-8 text-xs`}
          aria-hidden
        >
          {headerAvatarInitial(email)}
        </span>
      </button>

      {open && menuStyle && typeof document !== "undefined"
        ? createPortal(menuPanel, document.body)
        : null}
    </div>
  );
}

export function WorkspaceHeaderChrome({
  email,
  roles,
}: {
  email: string | null;
  roles: string[];
}) {
  return (
    <div
      className="flex shrink-0 items-center gap-0.5 sm:gap-1"
      aria-label="Workspace tools"
    >
      <WorkspaceNotificationsMenu />
      <ChromeIconLink href={SETTINGS_HREF} label="Settings">
        <Cog6ToothIcon className={workspaceActionIconMd} aria-hidden />
      </ChromeIconLink>
      <WorkspaceProfileMenu email={email} roles={roles} />
    </div>
  );
}
