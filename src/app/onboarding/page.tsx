"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api";
import { authApi, UserDto } from "@/lib/api/auth";
import { tenantsApi, type CreateTenantRequest } from "@/lib/api/tenants";
import { TenantForm } from "@/components/tenant-form";
import { ekycApi, type MyEkyc } from "@/lib/api/ekyc";
import { EkycDialog } from "@/components/ekyc-dialog";
import { EkycHandoffDialog } from "@/components/ekyc-handoff-dialog";
import { Wordmark } from "@/components/wordmark";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { CircleAlert, LogOut, Shield } from "lucide-react";

// Khớp cờ Ekyc:Required của backend; chỉ đặt "false" để thử luồng khi phát triển (xem .env.example).
const EKYC_REQUIRED = process.env.NEXT_PUBLIC_EKYC_REQUIRED !== "false";

export default function OnboardingPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [currentUser, setCurrentUser] = React.useState<UserDto | null>(null);
  const [isCheckingSession, setIsCheckingSession] = React.useState(true);
  const [myEkyc, setMyEkyc] = React.useState<MyEkyc | null>(null);
  const [ekycMode, setEkycMode] = React.useState<"camera" | "handoff" | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [correlationId, setCorrelationId] = React.useState<string | null>(null);

  React.useEffect(() => {
    let isMounted = true;
    Promise.all([
      authApi.me(),
      ekycApi.mine().catch(() => ({ status: "None" } as MyEkyc)),
    ])
      .then(([userData, ekycData]) => {
        if (!isMounted) return;
        if (userData.hasTenant && userData.tenants && userData.tenants.length > 0) {
          router.replace("/app");
          return;
        }
        setCurrentUser(userData);
        setMyEkyc(ekycData);
        setIsCheckingSession(false);
      })
      .catch(() => {
        if (isMounted) router.replace("/login?redirect=%2Fonboarding");
      });
    return () => {
      isMounted = false;
    };
  }, [router]);

  const handleLogout = async () => {
    await authApi.logout();
    router.push("/login");
  };

  const handleSubmit = async (data: CreateTenantRequest) => {
    setErrorMessage(null);
    setCorrelationId(null);

    if (EKYC_REQUIRED && myEkyc?.status !== "Verified") {
      setErrorMessage("Bạn cần xác minh danh tính (eKYC) của người quản lý tài khoản trước khi tạo doanh nghiệp.");
      setEkycMode("camera");
      return;
    }

    setIsSubmitting(true);
    try {
      await tenantsApi.create(data);

      toast("Đã tạo doanh nghiệp.", "success");
      router.push("/app");
    } catch (err) {
      if (err instanceof ApiError) {
        setCorrelationId(err.correlationId);
        setErrorMessage(err.message || "Không thể tạo doanh nghiệp.");
        if (err.code === "Identity.NotVerified" || err.message?.includes("eKYC")) {
          setEkycMode("camera");
        }
      } else {
        setErrorMessage("Không kết nối được máy chủ. Vui lòng thử lại.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasExistingTenant = Boolean(currentUser?.hasTenant);

  return (
    <div className="min-h-screen flex flex-col bg-page text-fg">
      <header className="h-14 bg-surface sticky top-0 z-30 border-b border-line">
        <div className="h-full max-w-content mx-auto px-4 lg:px-6 flex items-center justify-between gap-4">
          <Wordmark href={hasExistingTenant ? "/app" : "/"} />
          {currentUser && (
            <div className="flex items-center gap-3 text-xs">
              <span className="hidden sm:inline text-muted truncate max-w-[240px]">
                {currentUser.email}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded border border-line-strong text-fg hover:bg-page cursor-pointer font-medium"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Đăng xuất</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-[760px] mx-auto px-4 py-8">
        {isCheckingSession ? (
          <div className="flex flex-col gap-4">
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-[360px] w-full" />
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {currentUser?.role === "Admin" && (
              <div className="p-4 rounded border border-line bg-surface flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2.5 text-fg">
                  <Shield className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                  <span>Tài khoản Quản trị nền tảng có thể vào thẳng trung tâm điều hành.</span>
                </div>
                <Link
                  href="/admin"
                  className="text-primary font-bold underline underline-offset-4 hover:text-primary-hover shrink-0"
                >
                  Vào khu quản trị →
                </Link>
              </div>
            )}

            <PageHeader
              back={hasExistingTenant ? { href: "/app", label: "Quay lại" } : undefined}
              title={hasExistingTenant ? "Tạo thêm doanh nghiệp" : "Đăng ký doanh nghiệp"}
              description="Doanh nghiệp mới được dùng thử 14 ngày. Bạn là người quản lý tài khoản của doanh nghiệp này."
            />

            {EKYC_REQUIRED && myEkyc?.status !== "Verified" && (
              <div className="p-4 rounded border border-warning-border bg-warning-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-semibold text-warning">Cần xác minh danh tính người quản lý tài khoản</p>
                  <p className="text-xs text-warning mt-0.5">Chụp CCCD gắn chip và khuôn mặt của bạn. Việc này không thay đổi người đại diện của doanh nghiệp.</p>
                </div>
                <Button type="button" size="sm" variant="secondary" onClick={() => setEkycMode("camera")} className="shrink-0">
                  Xác minh ngay
                </Button>
              </div>
            )}

            {errorMessage && (
              <div role="alert" className="p-3 rounded border border-danger-border bg-danger-subtle text-sm text-danger flex items-start gap-2.5">
                <CircleAlert className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <p>
                  {errorMessage}
                  {correlationId && <span className="block text-xs text-muted">Mã tra cứu: {correlationId}</span>}
                </p>
              </div>
            )}

            {currentUser && (
              <TenantForm
                account={{ name: currentUser.fullName, email: currentUser.email, role: "Chủ doanh nghiệp" }}
                onSubmit={handleSubmit}
                actions={
                  <>
                    {hasExistingTenant && (
                      <Link href="/app">
                        <Button type="button" variant="secondary" disabled={isSubmitting}>
                          Hủy
                        </Button>
                      </Link>
                    )}
                    <Button type="submit" isLoading={isSubmitting}>
                      Tạo doanh nghiệp
                    </Button>
                  </>
                }
              />
            )}

            <EkycDialog
              open={ekycMode === "camera"}
              onClose={() => setEkycMode(null)}
              onVerified={(r) => {
                setMyEkyc(r);
                setErrorMessage(null);
                setEkycMode(null);
                toast("Đã xác minh danh tính eKYC thành công! Bạn có thể tiếp tục tạo doanh nghiệp.", "success");
              }}
              onUseOtherDevice={() => setEkycMode("handoff")}
            />
            <EkycHandoffDialog
              open={ekycMode === "handoff"}
              onClose={() => setEkycMode(null)}
              onBack={() => setEkycMode("camera")}
              onVerified={(r) => {
                setMyEkyc(r);
                setEkycMode(null);
                setErrorMessage(null);
                toast("Đã xác minh danh tính từ điện thoại thành công!", "success");
              }}
            />
          </div>
        )}
      </main>
    </div>
  );
}
