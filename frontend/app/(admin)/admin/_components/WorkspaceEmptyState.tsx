"use client";

import Link from "next/link";
import type { ElementType, ReactNode } from "react";
import {
  workspaceActionPrimaryMd,
  workspaceActionSecondaryMd,
  workspaceEmptyStateDashed,
  workspaceEmptyStateDashedCompact,
  workspaceEmptyStateInset,
  workspaceEmptyStatePlain,
} from "./workspaceUi";

const variantClasses = {
  dashed: workspaceEmptyStateDashed,
  dashedCompact: workspaceEmptyStateDashedCompact,
  inset: workspaceEmptyStateInset,
  plain: workspaceEmptyStatePlain,
} as const;

export type WorkspaceEmptyStateVariant = keyof typeof variantClasses;

export type WorkspaceEmptyStateAction = {
  label: string;
  href?: string;
  onClick?: () => void;
};

function EmptyStateAction({
  action,
  primary,
}: {
  action: WorkspaceEmptyStateAction;
  primary: boolean;
}) {
  const className = primary
    ? workspaceActionPrimaryMd
    : workspaceActionSecondaryMd;

  if (action.href) {
    return (
      <Link href={action.href} className={className}>
        {action.label}
      </Link>
    );
  }

  return (
    <button type="button" className={className} onClick={action.onClick}>
      {action.label}
    </button>
  );
}

export function WorkspaceEmptyState({
  children,
  variant = "dashed",
  as: Component = "p",
  className = "",
  title,
  body,
  hint,
  illustration,
  primaryAction,
  secondaryAction,
}: {
  children?: ReactNode;
  variant?: WorkspaceEmptyStateVariant;
  as?: ElementType;
  className?: string;
  title?: string;
  body?: string;
  hint?: string;
  illustration?: ReactNode;
  primaryAction?: WorkspaceEmptyStateAction;
  secondaryAction?: WorkspaceEmptyStateAction;
}) {
  const base = variantClasses[variant];
  const merged = className ? `${base} ${className}` : base;

  if (title != null) {
    return (
      <div className={merged}>
        {illustration ? (
          <div className="mb-4 flex justify-center">{illustration}</div>
        ) : null}
        <span className="block font-medium text-gray-600">{title}</span>
        {body ? (
          <span className="mt-1 block text-sm text-gray-500">{body}</span>
        ) : null}
        {hint ? (
          <span className="mt-2 block text-xs text-gray-500">{hint}</span>
        ) : null}
        {primaryAction || secondaryAction ? (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {primaryAction ? (
              <EmptyStateAction action={primaryAction} primary />
            ) : null}
            {secondaryAction ? (
              <EmptyStateAction action={secondaryAction} primary={false} />
            ) : null}
          </div>
        ) : null}
      </div>
    );
  }

  return <Component className={merged}>{children}</Component>;
}
