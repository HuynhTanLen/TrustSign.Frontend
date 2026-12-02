import * as React from "react";
import { cn } from "@/lib/cn";

export type ContractStatus =
  | "Draft"
  | "PendingApproval"
  | "Pending"
  | "Signing"
  | "Completed"
  | "Declined"
  | "Cancelled"
  | "Expired";

export type SubscriptionStatus = "Trial" | "Active" | "Expired";

export type BadgeTone =
  | "draft"
  | "pending"
  | "signing"
  | "trial"
  | "completed"
  | "declined"
  | "cancelled"
  | "expired";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  contractStatus?: ContractStatus;
  subscriptionStatus?: SubscriptionStatus;
  /** Sắc thái hiển thị tùy chọn khi không truyền `contractStatus` hoặc `subscriptionStatus`. */
  tone?: BadgeTone;
  size?: "sm" | "md";
  dot?: boolean;
}

const tones: Record<BadgeTone, string> = {
  draft: "bg-badge-draft-bg text-badge-draft-fg ring-transparent",
  pending: "bg-badge-pending-bg text-badge-pending-fg ring-transparent",
  signing: "bg-badge-signing-bg text-badge-signing-fg ring-transparent",
  trial: "bg-primary-subtle text-primary ring-transparent",
  completed: "bg-badge-completed-bg text-badge-completed-fg ring-transparent",
  declined: "bg-badge-declined-bg text-badge-declined-fg ring-transparent",
  cancelled: "bg-badge-cancelled-bg text-badge-cancelled-fg ring-transparent",
  expired: "bg-badge-expired-bg text-badge-expired-fg ring-transparent",
};

const sizes = {
  sm: "h-5 px-2 text-[11px] gap-1",
  md: "h-6 px-2.5 text-xs gap-1.5",
};

const contractBadges: Record<ContractStatus, { tone: BadgeTone; label: string }> = {
  Draft: { tone: "draft", label: "Nháp" },
  PendingApproval: { tone: "trial", label: "Chờ duyệt" },
  Pending: { tone: "pending", label: "Chờ ký" },
  Signing: { tone: "signing", label: "Đang ký" },
  Completed: { tone: "completed", label: "Hoàn tất" },
  Declined: { tone: "declined", label: "Từ chối" },
  Cancelled: { tone: "cancelled", label: "Đã hủy" },
  Expired: { tone: "expired", label: "Hết hạn" },
};

const subscriptionBadges: Record<SubscriptionStatus, { tone: BadgeTone; label: string }> = {
  Trial: { tone: "trial", label: "Dùng thử" },
  Active: { tone: "completed", label: "Hiệu lực" },
  Expired: { tone: "declined", label: "Hết hạn" },
};

export function Badge({
  className = "",
  contractStatus,
  subscriptionStatus,
  tone,
  size = "md",
  dot,
  children,
  ...props
}: BadgeProps) {
  const resolved = contractStatus
    ? contractBadges[contractStatus]
    : subscriptionStatus
    ? subscriptionBadges[subscriptionStatus]
    : undefined;

  // Không có trạng thái lẫn tone thì màu do className quyết định; thêm màu mặc định sẽ đè chữ trắng lên nền nhạt.
  const activeTone = tone ?? resolved?.tone;
  const showDot = dot ?? Boolean(contractStatus);

  return (
    <span
      className={cn(
        "inline-flex items-center rounded font-medium ring-1 ring-inset whitespace-nowrap select-none",
        sizes[size],
        activeTone && tones[activeTone],
        className,
      )}
      {...props}
    >
      {showDot && (
        <span className="relative flex h-2 w-2 shrink-0 items-center justify-center">
          <span
            aria-hidden="true"
            className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current"
          />
        </span>
      )}
      <span className="truncate">{children ?? resolved?.label}</span>
    </span>
  );
}
