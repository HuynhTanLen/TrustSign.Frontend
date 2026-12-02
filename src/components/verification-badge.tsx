import { Clock, ShieldAlert, ShieldCheck, ShieldX } from "lucide-react";
import { TENANT_VERIFICATION_LABELS, type TenantVerificationStatus } from "@/lib/api/tenants";

const META: Record<TenantVerificationStatus, { style: string; Icon: typeof ShieldCheck }> = {
  Unverified: {
    style: "bg-muted text-white border-fg",
    Icon: ShieldAlert,
  },
  Pending: {
    style: "bg-warning text-white border-warning",
    Icon: Clock,
  },
  Verified: {
    style: "bg-primary text-white border-primary-hover",
    Icon: ShieldCheck,
  },
  Rejected: {
    style: "bg-danger text-white border-danger",
    Icon: ShieldX,
  },
};

/** Nhãn trạng thái xác thực pháp nhân của doanh nghiệp. */
export function VerificationBadge({ status }: { status: TenantVerificationStatus }) {
  const { style, Icon } = META[status];
  return (
    <span className={`inline-flex items-center gap-1.5 h-6 px-2.5 rounded-sm text-xs font-semibold border ${style}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{TENANT_VERIFICATION_LABELS[status]}</span>
    </span>
  );
}
