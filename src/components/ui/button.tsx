"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "accent"
  | "gradient"
  | "danger"
  | "success"
  | "ghost"
  | "link"
  | "inverse";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  loadingText?: React.ReactNode;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const sizes: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-9 px-3.5 text-sm gap-2",
  lg: "h-10 px-5 text-sm gap-2",
};

const solid = "bg-primary text-white border border-primary hover:bg-primary-hover hover:border-primary-hover";
const variants: Record<ButtonVariant, string> = {
  primary: solid,
  accent: solid,
  gradient: solid,
  success: solid,
  secondary: "bg-surface border border-line-strong text-fg hover:bg-page",
  danger: "bg-danger text-white border border-danger hover:bg-danger-hover hover:border-danger-hover",
  ghost: "bg-transparent border border-transparent text-fg hover:bg-page",
  link: "!h-auto !p-0 bg-transparent border-transparent text-primary underline underline-offset-4 hover:text-primary-hover",
  inverse: "bg-surface border border-line text-fg hover:bg-page",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className = "",
      variant = "primary",
      size = "md",
      type = "button",
      isLoading = false,
      loadingText,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      children,
      onClick,
      ...props
    },
    ref,
  ) => {
    const isDisabled = Boolean(disabled || isLoading);

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (isDisabled) {
        e.preventDefault();
        return;
      }
      onClick?.(e);
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-disabled={isDisabled || undefined}
        aria-busy={isLoading || undefined}
        onClick={handleClick}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded font-semibold select-none cursor-pointer",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          sizes[size],
          variants[variant],
          fullWidth && "w-full",
          className,
        )}
        {...props}
      >
        {isLoading ? (
          <span
            aria-hidden="true"
            className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0"
          />
        ) : (
          leftIcon && (
            <span aria-hidden="true" className="inline-flex items-center shrink-0 [&_svg]:w-4 [&_svg]:h-4">
              {leftIcon}
            </span>
          )
        )}

        {isLoading && loadingText ? (
          <span className="truncate">{loadingText}</span>
        ) : (
          <span className="inline-flex items-center justify-center gap-2 truncate [&_svg]:inline-block [&_svg]:shrink-0 [&_svg]:w-4 [&_svg]:h-4">
            {children}
          </span>
        )}

        {!isLoading && rightIcon && (
          <span aria-hidden="true" className="inline-flex items-center shrink-0 [&_svg]:w-4 [&_svg]:h-4">
            {rightIcon}
          </span>
        )}
      </button>
    );
  },
);

Button.displayName = "Button";
