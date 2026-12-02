"use client";

import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authApi, UserDto } from "@/lib/api/auth";
import { type TenantRole } from "@/lib/api/tenants";
import { TENANT_ROLE_LABELS, WorkspaceContext } from "@/lib/workspace-context";
import { Skeleton } from "@/components/ui/skeleton";
import { AppShell, UserMenu, menuItemClass, type ShellNavItem } from "@/components/app-shell";
import {
  CreditCard,
  FilePenLine,
  FileText,
  LayoutDashboard,
  LogOut,
  PenLine,
  Settings,
  Shield,
} from "lucide-react";

function AppLayoutShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = React.useState<UserDto | null>(null);
  const [selectedTenantId, setSelectedTenantId] = React.useState<string>("");
  const [isInitializing, setIsInitializing] = React.useState(true);

  const loadUser = React.useCallback(async () => {
    const data = await authApi.me();
    setUser(data);
    if (data.activeTenantId) {
      setSelectedTenantId(data.activeTenantId);
    } else if (data.tenants && data.tenants.length > 0) {
      setSelectedTenantId(data.tenants[0].id);
    }
  }, []);

  React.useEffect(() => {
    let isMounted = true;
    authApi
      .me()
      .then((data) => {
        if (!isMounted) return;
        setUser(data);
        if (!data.hasTenant || !data.tenants || data.tenants.length === 0) {
          router.replace(data.role === "Admin" ? "/admin" : "/onboarding");
          return;
        }
        setSelectedTenantId(data.activeTenantId ?? data.tenants[0].id);
        setIsInitializing(false);
      })
      .catch(() => {
        if (isMounted) {
          router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [pathname, router]);

  const handleLogout = async () => {
    await authApi.logout();
    router.push("/login");
  };

  const handleOpenSettings = React.useCallback(() => {
    router.push("/app/settings");
  }, [router]);

  const currentRole: TenantRole =
    user?.tenants?.find((t) => t.id === selectedTenantId)?.role ?? "Employee";

  const activeTenantInfo =
    user?.tenants?.find((t) => t.id === selectedTenantId) ?? user?.tenants?.[0];

  // Menu cố định ngay từ lúc tải để không nhảy vị trí; Thành viên nằm trong Cài đặt.
  const nav: ShellNavItem[] = [
    { href: "/app", label: "Tổng quan", icon: LayoutDashboard, exact: true },
    { href: "/app/contracts", label: "Hợp đồng", icon: FileText },
    { href: "/app/templates", label: "Mẫu hợp đồng", icon: FilePenLine },
    { href: "/app/signatures", label: "Chữ ký đã lưu", icon: PenLine },
  ];
  const secondaryNav: ShellNavItem[] = [
    { href: "/app/billing", label: "Gói và thanh toán", icon: CreditCard },
    { href: "/app/settings", label: "Cài đặt", icon: Settings },
  ];

  // Giữ chỗ cùng chiều cao với khối doanh nghiệp để thanh bên không nhảy khi tải xong.
  const tenantBox = (name: React.ReactNode, role: React.ReactNode) => (
    <div className="px-2.5 py-2 rounded border border-line">
      <div className="text-sm font-medium text-fg truncate leading-5">{name}</div>
      <div className="text-xs text-muted truncate leading-4">{role}</div>
    </div>
  );

  if (isInitializing || !user) {
    return (
      <AppShell
        homeHref="/app"
        nav={nav}
        secondaryNav={secondaryNav}
        sidebarTop={tenantBox(<Skeleton className="h-4 w-32 my-0.5" />, <Skeleton className="h-3 w-20" />)}
      >
        <div className="flex flex-col gap-4">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-64" />
        </div>
      </AppShell>
    );
  }

  return (
    <WorkspaceContext.Provider
      value={{
        user,
        activeTenantId: selectedTenantId,
        currentRole,
        openProfileModal: handleOpenSettings,
        refreshUser: loadUser,
      }}
    >
      <AppShell
        homeHref="/app"
        nav={nav}
        secondaryNav={secondaryNav}
        sidebarTop={tenantBox(activeTenantInfo?.name ?? "Doanh nghiệp", TENANT_ROLE_LABELS[currentRole] ?? currentRole)}
        account={
          <UserMenu name={user.fullName} email={user.email} avatarUrl={user.avatarUrl}>
            {(close) => (
              <>
                <Link
                  href="/app/settings"
                  onClick={close}
                  className={menuItemClass}
                >
                  <Settings className="w-4 h-4 text-muted" aria-hidden="true" />
                  Cài đặt tài khoản
                </Link>
                {user.role === "Admin" && (
                  <Link href="/admin" onClick={close} className={menuItemClass}>
                    <Shield className="w-4 h-4 text-muted" aria-hidden="true" />
                    Quản trị nền tảng
                  </Link>
                )}
                <div className="border-t border-line my-1" />
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`${menuItemClass} text-danger hover:bg-danger-subtle`}
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  Đăng xuất
                </button>
              </>
            )}
          </UserMenu>
        }
      >
        <div key={selectedTenantId}>{children}</div>
      </AppShell>
    </WorkspaceContext.Provider>
  );
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-page text-sm text-muted">
          Đang tải không gian làm việc…
        </div>
      }
    >
      <AppLayoutShell>{children}</AppLayoutShell>
    </Suspense>
  );
}
