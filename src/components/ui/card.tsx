import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { Skeleton } from "./skeleton";

export interface CardProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  icon?: LucideIcon;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
  loading?: boolean;
  children?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  interactive?: boolean;
}

export function CardHeader({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  return (
    <header
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-surface-alt border-b border-line",
        className,
      )}
      {...props}
    >
      {children}
    </header>
  );
}

export function CardBody({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("p-5 sm:p-6", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  return (
    <footer
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 px-5 py-3 bg-surface-alt border-t border-line text-xs text-muted",
        className,
      )}
      {...props}
    >
      {children}
    </footer>
  );
}

export function Card({
  title,
  description,
  icon: Icon,
  actions,
  footer,
  loading = false,
  interactive = false,
  children,
  className = "",
  bodyClassName = "p-5 sm:p-6",
  ...props
}: CardProps) {
  return (
    <section
      aria-busy={loading || undefined}
      className={cn(
        "relative bg-surface border border-line rounded overflow-hidden",
        interactive && "hover:border-line-strong",
        className,
      )}
      {...props}
    >
      {title && (
        <CardHeader>
          <div className="flex items-center gap-2.5 min-w-0">
            {Icon && (
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-primary-subtle text-primary border border-primary-border shrink-0">
                <Icon className="w-4 h-4" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-fg truncate">{title}</h2>
              {description && <p className="text-xs text-muted mt-0.5">{description}</p>}
            </div>
          </div>
          {actions && <div className="flex items-center gap-2 shrink-0 text-sm">{actions}</div>}
        </CardHeader>
      )}
      <div className={bodyClassName}>
        {loading ? (
          <div className="p-5 flex flex-col gap-3">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ) : (
          children
        )}
      </div>
      {footer && <CardFooter>{footer}</CardFooter>}
    </section>
  );
}

Card.Header = CardHeader;
Card.Body = CardBody;
Card.Footer = CardFooter;

export interface StatCardProps {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: LucideIcon;
  tone?: "primary" | "success" | "warning" | "danger";
  loading?: boolean;
  className?: string;
}

/** Thẻ số liệu: nhãn, giá trị, gợi ý. */
export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "primary",
  loading = false,
  className = "",
}: StatCardProps) {
  const iconTone = {
    primary: "bg-primary-subtle text-primary border-primary-border",
    success: "bg-success-subtle text-success border-success-border",
    warning: "bg-warning-subtle text-warning border-warning-border",
    danger: "bg-danger-subtle text-danger border-danger-border",
  }[tone];

  if (loading) {
    return (
      <div
        aria-busy="true"
        className={cn(
          "bg-surface border border-line rounded p-5 flex flex-col gap-3",
          className,
        )}
      >
        <Skeleton className="h-3.5 w-1/2" />
        <Skeleton className="h-7 w-2/3" />
        <Skeleton className="h-3 w-3/4" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative bg-surface border border-line rounded p-5",

        "overflow-hidden cursor-default",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-muted truncate">
            {label}
          </p>
          <div className="mt-2 text-2xl font-semibold text-fg tabular-nums truncate">
            {value}
          </div>
        </div>
        {Icon && (
          <span
            className={cn(
              "inline-flex items-center justify-center w-10 h-10 rounded-sm border shrink-0",
              iconTone,
            )}
          >
            <Icon className="w-5 h-5" aria-hidden="true" />
          </span>
        )}
      </div>
      {hint && <div className="mt-3 text-xs text-muted flex items-center gap-1.5 font-medium">{hint}</div>}
    </div>
  );
}
