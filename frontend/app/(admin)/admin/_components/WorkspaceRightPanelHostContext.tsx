"use client";

import { createContext, useContext, type ReactNode } from "react";

type WorkspaceRightPanelHostContextValue = {
  open: boolean;
  onClose: () => void;
} | null;

const WorkspaceRightPanelHostContext =
  createContext<WorkspaceRightPanelHostContextValue>(null);

export function WorkspaceRightPanelHostProvider({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <WorkspaceRightPanelHostContext.Provider value={{ open, onClose }}>
      {children}
    </WorkspaceRightPanelHostContext.Provider>
  );
}

/** When inside {@link WorkspacePageWithRightPanel}, page layout dims work surface only. */
export function useWorkspaceRightPanelHost(): WorkspaceRightPanelHostContextValue {
  return useContext(WorkspaceRightPanelHostContext);
}
