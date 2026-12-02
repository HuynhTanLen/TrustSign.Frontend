"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileText, Plus } from "lucide-react";
import { tenantsApi, type TenantDto } from "@/lib/api/tenants";
import { subscriptionApi, type CurrentSubscription } from "@/lib/api/subscription";
import { contractsApi, type ContractListItem } from "@/lib/api/contracts";
import { useApi } from "@/lib/use-api";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";
import { useWorkspace } from "@/lib/workspace-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/chart";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { Table } from "@/components/ui/table";

interface WorkspaceOverviewData {
  tenants: TenantDto[];
  subscription: CurrentSubscription | null;
  contracts: ContractListItem[];
}

type ContractFilter = "all" | "active" | "completed" | "draft";

const LANES: { id: Exclude<ContractFilter, "all">; label: string; sub: string }[] = [
  { id: "active", label: "Đang chờ ký", sub: "Đã gửi, chưa ký xong" },
  { id: "completed", label: "Đã hoàn tất", sub: "Các bên đã ký đủ" },
  { id: "draft", label: "Bản nháp", sub: "Chưa gửi đi" },
];

function matches(c: ContractListItem, f: ContractFilter) {
  if (f === "active") return c.status === "Pending" || c.status === "Signing" || c.status === "PendingApproval";
  if (f === "completed") return c.status === "Completed";
  if (f === "draft") return c.status === "Draft";
  return true;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, activeTenantId } = useWorkspace();

  const { data, error, isLoading, isRefreshing, reload } = useApi<WorkspaceOverviewData>(
    `m1-m3-overview:${activeTenantId}`,
    async () => {
      const [tenants, subscriptionResult, contractsResult] = await Promise.all([
        tenantsApi.mine(),
        subscriptionApi.current().catch(() => null),
        contractsApi.list().catch(() => []),
      ]);
      return { tenants, subscription: subscriptionResult, contracts: contractsResult };
    },
  );

  const [filter, setFilter] = React.useState<ContractFilter>("all");
  const contracts = React.useMemo(() => data?.contracts ?? [], [data?.contracts]);
  const filtered = React.useMemo(() => contracts.filter((c) => matches(c, filter)), [contracts, filter]);

  const activeTenant = data?.tenants.find((t) => t.id === activeTenantId);
  const sub = data?.subscription;
  const quotaUsed = sub?.quotaUsed ?? 0;
  const quotaLimit = sub?.quotaLimit ?? 0;
  const quotaRatio = quotaLimit > 0 ? quotaUsed / quotaLimit : 0;

  if (error) {
    return <ErrorState error={error} onRetry={reload} />;
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Tổng quan"
        description={activeTenant?.name}
        actions={
          <Link href="/app/contracts/new">
            <Button leftIcon={<Plus />}>Soạn hợp đồng</Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <div className="lg:col-span-2 flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {LANES.map((lane) => {
              const active = filter === lane.id;
              return (
                <button
                  key={lane.id}
                  type="button"
                  onClick={() => setFilter(active ? "all" : lane.id)}
                  aria-pressed={active}
                  className={`text-left p-4 rounded border cursor-pointer ${
                    active ? "bg-primary-subtle border-primary" : "bg-surface border-line hover:border-line-strong"
                  }`}
                >
                  <span className="text-sm text-muted">{lane.label}</span>
                  <p className="mt-1 text-2xl font-semibold text-fg tabular-nums">
                    {isLoading ? "—" : contracts.filter((c) => matches(c, lane.id)).length}
                  </p>
                  <p className="text-xs text-subtle">{lane.sub}</p>
                </button>
              );
            })}
          </div>

          <section className="bg-surface border border-line rounded">
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-line">
              <h2 className="text-[15px] font-semibold text-fg">
                Hợp đồng gần đây
                {filter !== "all" && (
                  <button
                    type="button"
                    onClick={() => setFilter("all")}
                    className="ml-3 text-xs font-normal text-primary hover:underline cursor-pointer"
                  >
                    Bỏ lọc
                  </button>
                )}
              </h2>
              <Link href="/app/contracts" className="text-sm text-primary hover:underline">
                Xem tất cả
              </Link>
            </div>
            <Table
              bare
              loading={isLoading}
              refreshing={isRefreshing}
              rows={filtered.slice(0, 8)}
              getRowKey={(c) => c.id}
              empty={
                <div className="p-8">
                  <EmptyState
                    icon={<FileText />}
                    compact
                    title="Chưa có hợp đồng nào"
                    description="Soạn hợp đồng từ mẫu hoặc tải file PDF lên để gửi ký."
                    actionLabel="Soạn hợp đồng"
                    onAction={() => router.push("/app/contracts/new")}
                  />
                </div>
              }
              columns={[
                {
                  key: "title",
                  header: "Tên hợp đồng",
                  primary: true,
                  render: (c) => (
                    <Link href={`/app/contracts/${c.id}`} className="font-medium text-primary hover:underline block truncate max-w-md">
                      {c.title}
                    </Link>
                  ),
                },
                { key: "partner", header: "Bên B", render: (c) => <span className="text-muted">{c.partner}</span> },
                { key: "status", header: "Trạng thái", render: (c) => <Badge contractStatus={c.status} size="sm" /> },
                {
                  key: "sent",
                  header: "Ngày gửi",
                  align: "right",
                  render: (c) => <span className="text-muted">{c.sentAt ? formatDateTime(c.sentAt) : "—"}</span>,
                },
              ]}
            />
          </section>
        </div>

        <aside className="flex flex-col gap-5">
          <section className="bg-surface border border-line rounded p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-semibold text-fg">Gói dịch vụ</h2>
              {sub && <Badge subscriptionStatus={sub.status} size="sm" />}
            </div>
            {isLoading || !data ? (
              <div className="mt-3 space-y-2">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-2 w-full" />
              </div>
            ) : (
              <div className="mt-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-lg font-semibold text-fg tabular-nums">
                    {quotaUsed} / {quotaLimit}
                  </span>
                  <span className="text-xs text-muted">hợp đồng đã gửi</span>
                </div>
                <Progress
                  value={quotaUsed}
                  max={quotaLimit}
                  tone={quotaRatio >= 0.9 ? "danger" : quotaRatio >= 0.7 ? "warning" : "primary"}
                  label="Hạn mức hợp đồng đã gửi"
                  className="h-1.5 mt-2"
                />
                {sub && (
                  <div className="mt-3 pt-3 border-t border-line flex items-center justify-between text-sm">
                    <div>
                      <p className="text-fg">
                        {sub.planName} · {formatMoney(sub.price)}
                      </p>
                      <p className="text-xs text-muted">Hết hạn {formatDate(sub.expiresAt)}</p>
                    </div>
                    <Link href="/app/billing" className="text-primary hover:underline shrink-0">
                      Nâng cấp
                    </Link>
                  </div>
                )}
              </div>
            )}
          </section>

          <section className="bg-surface border border-line rounded p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-semibold text-fg">Doanh nghiệp</h2>
              <Link href="/app/settings?tab=company" className="text-sm text-primary hover:underline">
                Sửa
              </Link>
            </div>
            {isLoading || !activeTenant ? (
              <div className="mt-3 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ) : (
              <dl className="mt-3 space-y-2 text-sm">
                <div>
                  <dt className="text-xs text-muted">Mã số thuế</dt>
                  <dd className="text-fg">{activeTenant.taxCode || "Chưa cập nhật"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Người đại diện</dt>
                  <dd className="text-fg">
                    {activeTenant.representativeName || "Chưa cập nhật"}
                    {activeTenant.representativeTitle && <span className="text-muted"> · {activeTenant.representativeTitle}</span>}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Email nhận thông báo</dt>
                  <dd className="text-fg break-all">{activeTenant.contactEmail || user.email}</dd>
                </div>
              </dl>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
