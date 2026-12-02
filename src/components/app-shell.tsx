"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronUp, Menu, X, type LucideIcon } from "lucide-react";
import { Wordmark } from "@/components/wordmark";
import { Avatar } from "@/components/avatar";

export interface ShellNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  badge?: string;
}

interface AppShellProps {
  homeHref: string;
  wordmarkSuffix?: string;
  nav: ShellNavItem[];
  secondaryNav?: ShellNavItem[];
  /** Khối trên menu (doanh nghiệp đang làm việc). */
  sidebarTop?: React.ReactNode;
  /** Khối cuối thanh bên (menu tài khoản). */
  account?: React.ReactNode;
  children: React.ReactNode;
}

function NavLinks({ items, pathname, onNavigate }: { items: ShellNavItem[]; pathname: string; onNavigate?: () => void }) {
  return (
    <>
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={`flex items-center gap-2.5 h-9 px-2.5 rounded text-sm ${
              isActive ? "bg-primary-subtle text-primary font-semibold" : "text-muted hover:bg-page hover:text-fg"
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.label}</span>
            {item.badge && (
              <span className="ml-auto px-1.5 rounded bg-page text-[11px] font-medium text-muted">{item.badge}</span>
            )}
          </Link>
        );
      })}
    </>
  );
}

/** Khung ứng dụng: thanh điều hướng dọc 220px cố định bên trái, nội dung chiếm phần còn lại. */
export function AppShell({ homeHref, wordmarkSuffix, nav, secondaryNav, sidebarTop, account, children }: AppShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const sidebar = (onNavigate?: () => void) => (
    <>
      <div className="h-14 shrink-0 flex items-center justify-between px-4 border-b border-line">
        <Wordmark href={homeHref} suffix={wordmarkSuffix} />
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            className="p-1.5 rounded text-muted hover:bg-page"
            aria-label="Đóng menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
      {sidebarTop && <div className="px-3 pt-3">{sidebarTop}</div>}
      <nav className="flex-1 overflow-y-auto px-2 py-3 flex flex-col gap-0.5" aria-label="Điều hướng chính">
        <NavLinks items={nav} pathname={pathname} onNavigate={onNavigate} />
        {secondaryNav && secondaryNav.length > 0 && (
          <>
            <div className="h-px bg-line my-2 mx-1" />
            <NavLinks items={secondaryNav} pathname={pathname} onNavigate={onNavigate} />
          </>
        )}
      </nav>
      {account && <div className="shrink-0 border-t border-line p-2">{account}</div>}
    </>
  );

  return (
    <div className="min-h-screen bg-page text-fg">
      <aside className="hidden lg:flex flex-col fixed inset-y-0 left-0 w-[220px] bg-surface border-r border-line z-30">
        {sidebar()}
      </aside>

      <header className="lg:hidden h-14 sticky top-0 z-30 bg-surface border-b border-line flex items-center gap-3 px-4">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center justify-center w-9 h-9 rounded border border-line text-fg hover:bg-page"
          aria-label="Mở menu điều hướng"
        >
          <Menu className="w-5 h-5" />
        </button>
        <Wordmark href={homeHref} suffix={wordmarkSuffix} />
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-overlay" onClick={() => setMobileOpen(false)} />
          <aside className="fixed inset-y-0 left-0 w-[260px] max-w-[85vw] bg-surface flex flex-col shadow-xl">
            {sidebar(() => setMobileOpen(false))}
          </aside>
        </div>
      )}

      <main className="lg:pl-[220px]">
        <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8 py-6">{children}</div>
      </main>
    </div>
  );
}

/** Nút tài khoản ở cuối thanh bên; menu mở lên trên. */
export function UserMenu({
  name,
  email,
  avatarUrl,
  children,
}: {
  name?: string;
  email?: string;
  avatarUrl?: string | null;
  children: (close: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="w-full flex items-center gap-2.5 p-1.5 rounded text-left hover:bg-page cursor-pointer"
      >
        <Avatar name={name} src={avatarUrl} className="h-7 w-7 text-xs shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-fg truncate leading-tight">{name}</span>
          <span className="block text-xs text-muted truncate leading-tight">{email}</span>
        </span>
        <ChevronUp className="w-4 h-4 text-muted shrink-0" aria-hidden="true" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute left-0 right-0 bottom-full mb-1 rounded bg-surface border border-line shadow-menu py-1 z-50 text-sm text-fg motion-safe:animate-fade-in"
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

export const menuItemClass =
  "w-full flex items-center gap-2.5 px-3 h-9 text-left text-sm text-fg hover:bg-page cursor-pointer";
