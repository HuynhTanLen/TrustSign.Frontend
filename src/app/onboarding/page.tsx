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
import {
  Check,
  CircleAlert,
  LogOut,
  ScanFace,
  Shield,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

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
      setErrorMessage("Yêu cầu pháp lý: Bạn cần hoàn thành xác minh danh tính (eKYC) trước khi khởi tạo doanh nghiệp.");
      setEkycMode("camera");
      return;
    }

    setIsSubmitting(true);
    try {
      await tenantsApi.create(data);

      toast("Đã khởi tạo không gian doanh nghiệp mới", "success");
      router.push("/app");
    } catch (err) {
      if (err instanceof ApiError) {
        setCorrelationId(err.correlationId);
        setErrorMessage(err.message || "Không thể tạo doanh nghiệp.");
        if (err.code === "Identity.NotVerified" || err.message?.includes("eKYC")) {
          setEkycMode("camera");
        }
      } else {
        setErrorMessage("Không kết nối được máy chủ API. Vui lòng kiểm tra backend đang chạy.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasExistingTenant = Boolean(currentUser?.hasTenant);

  return (
    <div className="min-h-screen flex flex-col bg-page text-fg">
      <header className="h-16 navy-panel text-white sticky top-0 z-30 border-b border-white/10 shadow-xs">
        <div className="h-full max-w-content mx-auto px-4 lg:px-6 flex items-center justify-between gap-4">
          <Wordmark href={hasExistingTenant ? "/app" : "/"} tone="light" />
          {currentUser && (
            <div className="flex items-center gap-3 text-xs">
              <span className="hidden sm:inline text-topbar-muted truncate max-w-[240px]">
                {currentUser.email}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md bg-white/10 border border-white/15 text-white hover:bg-white/18 cursor-pointer font-medium"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Đăng xuất</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-content mx-auto px-4 lg:px-6 py-8 lg:py-10 motion-safe:animate-fade-up">
        {isCheckingSession ? (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2 pb-4 border-b border-line">
              <Skeleton className="h-8 w-72" />
              <Skeleton className="h-5 w-96 max-w-full" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6 lg:gap-8 items-start">
              <div className="flex flex-col gap-5">
                <Skeleton className="h-[260px] w-full rounded-xl" />
                <Skeleton className="h-[220px] w-full rounded-xl" />
              </div>
              <div className="flex flex-col gap-4">
                <Skeleton className="h-[160px] w-full rounded-xl" />
                <Skeleton className="h-[180px] w-full rounded-xl" />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-6 lg:gap-8">
            {currentUser?.role === "Admin" && (
              <div className="p-4 rounded-xl border border-line bg-selected flex flex-wrap items-center justify-between gap-3 text-sm shadow-xs">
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
              back={hasExistingTenant ? { href: "/app", label: "Quay lại không gian làm việc" } : undefined}
              title={hasExistingTenant ? "Tạo thêm doanh nghiệp" : "Thiết lập doanh nghiệp đầu tiên"}
              description="Khởi tạo không gian pháp nhân. Bạn là người quản lý tài khoản: soạn và gửi hợp đồng; người ký là người đại diện hoặc người được ủy quyền."
            />

            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px] gap-6 lg:gap-8 items-start">
              {/* Cột chính: biểu mẫu khởi tạo doanh nghiệp */}
              <div className="order-2 lg:order-1 min-w-0 flex flex-col gap-5">
                {errorMessage && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl border border-danger/25 bg-badge-declined-bg text-sm text-danger flex items-start gap-3"
                  >
                    <CircleAlert className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold">{errorMessage}</p>
                      {correlationId && <p className="text-xs mt-0.5">Mã tra cứu: {correlationId}</p>}
                    </div>
                  </div>
                )}

                {currentUser && (
                  <TenantForm
                    account={{ name: currentUser.fullName, email: currentUser.email }}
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
                        <Button type="submit" variant="primary" size="lg" isLoading={isSubmitting}>
                          Hoàn tất & Khởi tạo doanh nghiệp
                        </Button>
                      </>
                    }
                  />
                )}
              </div>

              {/* Cột phụ bên phải: trạng thái eKYC, gói dùng thử & tiến độ */}
              <aside className="order-1 lg:order-2 flex flex-col gap-4 lg:sticky lg:top-24">
                {myEkyc?.status === "Verified" ? (
                  <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200/80 shadow-xs flex flex-col gap-3 text-sm">
                    <div className="flex items-start gap-3">
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-emerald-600 text-white shrink-0 shadow-xs">
                        <ShieldCheck className="w-4 h-4 text-white" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <span className="inline-block text-[11px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md mb-1">
                          Đã xác minh qua CCCD
                        </span>
                        <p className="font-semibold text-emerald-950 truncate">{myEkyc.fullName}</p>
                        <p className="text-xs text-emerald-800/80 mt-0.5">
                          CCCD: {myEkyc.maskedCitizenId} · Sinh trắc học hợp lệ.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : EKYC_REQUIRED ? (
                  <div className="p-5 rounded-xl bg-amber-50 border border-amber-200 shadow-xs flex flex-col gap-3.5 text-sm">
                    <div className="flex items-start gap-3">
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-amber-600 text-white shrink-0 shadow-xs">
                        <ScanFace className="w-4 h-4 text-white" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-amber-950 leading-snug">
                          Yêu cầu xác minh danh tính chủ doanh nghiệp (eKYC)
                        </p>
                        <p className="text-xs text-amber-900/80 mt-1 leading-relaxed">
                          Xác minh danh tính của bạn (người quản lý tài khoản) bằng CCCD gắn chip. Người đại diện theo pháp luật khai riêng ở biểu mẫu bên cạnh.
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="md"
                      variant="primary"
                      fullWidth
                      onClick={() => setEkycMode("camera")}
                      leftIcon={<ScanFace className="w-4 h-4" />}
                    >
                      Xác minh eKYC ngay
                    </Button>
                  </div>
                ) : null}

                <div className="p-5 rounded-xl bg-surface border border-line shadow-xs flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-primary text-white shrink-0 shadow-xs">
                      <Sparkles className="w-4 h-4 text-white" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-fg text-sm leading-snug">Tự động kích hoạt Gói dùng thử 14 ngày</p>
                      <p className="text-xs text-muted mt-1 leading-relaxed">
                        Doanh nghiệp mới được tặng ngay hạn mức hợp đồng gửi ký để bạn và đồng nghiệp trải nghiệm toàn bộ tính năng.
                      </p>
                    </div>
                  </div>
                  <ul className="pt-2 border-t border-line flex flex-col gap-1.5 text-xs text-fg">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                      <span>Không cần thanh toán hay thẻ trước</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                      <span>Đầy đủ ký số, eKYC và quản lý thành viên</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                      <span>Sẵn sàng gửi hợp đồng ngay sau khi tạo</span>
                    </li>
                  </ul>
                </div>

                <div className="hidden lg:flex flex-col gap-2.5 p-5 rounded-xl bg-surface border border-line shadow-xs text-xs">
                  <p className="font-semibold text-fg text-sm">Các bước hoàn tất</p>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={
                        !EKYC_REQUIRED || myEkyc?.status === "Verified"
                          ? "inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-600 text-white shrink-0"
                          : "inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-100 text-amber-800 font-bold shrink-0"
                      }
                    >
                      {!EKYC_REQUIRED || myEkyc?.status === "Verified" ? (
                        <Check className="w-3 h-3" aria-hidden="true" />
                      ) : (
                        "1"
                      )}
                    </span>
                    <span className={!EKYC_REQUIRED || myEkyc?.status === "Verified" ? "text-muted line-through" : "text-fg font-medium"}>
                      Xác minh danh tính (eKYC)
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary-subtle text-primary font-bold shrink-0">
                      {EKYC_REQUIRED ? "2" : "1"}
                    </span>
                    <span className="text-fg font-medium">Điền thông tin doanh nghiệp &amp; người đại diện</span>
                  </div>
                </div>
              </aside>
            </div>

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
