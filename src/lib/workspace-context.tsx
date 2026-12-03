"use client";

import * as React from "react";
import type { UserDto } from "@/lib/api/auth";
import type { TenantRole } from "@/lib/api/tenants";

export const TENANT_ROLE_LABELS: Record<TenantRole, string> = {
  TenantOwner: "Quản lý tài khoản",
};

export interface WorkspaceContextValue {
  user: UserDto;
  activeTenantId: string;
  currentRole: TenantRole;
  openProfileModal: () => void;
  refreshUser: () => Promise<void>;
}

export const WorkspaceContext = React.createContext<WorkspaceContextValue | null>(null);

const fallbackWorkspaceValue: WorkspaceContextValue = {
  user: {
    id: "",
    email: "",
    fullName: "",
    role: "User",
    emailVerified: true,
    hasTenant: false,
    tenants: [],
  },
  activeTenantId: "",
  currentRole: "TenantOwner",
  openProfileModal: () => {},
  refreshUser: async () => {},
};

export function useWorkspace(): WorkspaceContextValue {
  const ctx = React.useContext(WorkspaceContext);
  return ctx ?? fallbackWorkspaceValue;
}
