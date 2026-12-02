"use client";

import * as React from "react";
import type { CreateTenantRequest, TenantDto } from "@/lib/api/tenants";
import { Input } from "@/components/ui/input";

const TAX_CODE_REGEX = /^\d{10}(-\d{3})?$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TITLE_SUGGESTIONS = ["Giám đốc", "Tổng giám đốc", "Phó giám đốc", "Chủ doanh nghiệp", "Chủ tịch HĐTV", "Chủ tịch HĐQT"];

type Values = {
  name: string;
  taxCode: string;
  address: string;
  phone: string;
  contactEmail: string;
  representativeName: string;
  representativeTitle: string;
  representativeEmail: string;
  signatorySameAsRepresentative: boolean;
  signatoryName: string;
  signatoryTitle: string;
  signatoryEmail: string;
  signatoryAuthorization: string;
};

function fromTenant(t?: TenantDto): Values {
  return {
    name: t?.name ?? "",
    taxCode: t?.taxCode ?? "",
    address: t?.address ?? "",
    phone: t?.phone ?? "",
    contactEmail: t?.contactEmail ?? "",
    representativeName: t?.representativeName ?? "",
    representativeTitle: t?.representativeTitle ?? "",
    representativeEmail: t?.representativeEmail ?? "",
    signatorySameAsRepresentative: t?.signatorySameAsRepresentative ?? true,
    signatoryName: t?.signatoryName ?? "",
    signatoryTitle: t?.signatoryTitle ?? "",
    signatoryEmail: t?.signatoryEmail ?? "",
    signatoryAuthorization: t?.signatoryAuthorization ?? "",
  };
}

/** Kiểm tra form; trả về lỗi theo tên trường. */
function validate(v: Values): Partial<Record<keyof Values, string>> {
  const e: Partial<Record<keyof Values, string>> = {};
  const name = v.name.trim();
  if (!name || name.length > 200) e.name = "Nhập tên doanh nghiệp (tối đa 200 ký tự).";
  if (v.taxCode.trim() && !TAX_CODE_REGEX.test(v.taxCode.trim())) e.taxCode = "Mã số thuế gồm 10 số, hoặc 13 số dạng 0101234567-001.";
  if (v.contactEmail.trim() && !EMAIL_REGEX.test(v.contactEmail.trim())) e.contactEmail = "Email không hợp lệ.";
  if (!v.representativeName.trim()) e.representativeName = "Nhập họ tên người đại diện.";
  if (!v.representativeTitle.trim()) e.representativeTitle = "Nhập chức vụ.";
  if (!EMAIL_REGEX.test(v.representativeEmail.trim())) e.representativeEmail = "Nhập email hợp lệ.";
  if (!v.signatorySameAsRepresentative) {
    if (!v.signatoryName.trim()) e.signatoryName = "Nhập họ tên người ký.";
    if (!v.signatoryTitle.trim()) e.signatoryTitle = "Nhập chức vụ.";
    if (!EMAIL_REGEX.test(v.signatoryEmail.trim())) e.signatoryEmail = "Nhập email hợp lệ.";
    if (!v.signatoryAuthorization.trim()) e.signatoryAuthorization = "Nhập căn cứ ủy quyền.";
  }
  return e;
}

function toRequest(v: Values): CreateTenantRequest {
  const opt = (s: string) => s.trim() || undefined;
  const same = v.signatorySameAsRepresentative;
  return {
    name: v.name.trim(),
    taxCode: opt(v.taxCode),
    address: opt(v.address),
    phone: opt(v.phone),
    contactEmail: opt(v.contactEmail),
    representativeName: v.representativeName.trim(),
    representativeTitle: v.representativeTitle.trim(),
    representativeEmail: v.representativeEmail.trim(),
    signatorySameAsRepresentative: same,
    signatoryName: same ? null : v.signatoryName.trim(),
    signatoryTitle: same ? null : v.signatoryTitle.trim(),
    signatoryEmail: same ? null : v.signatoryEmail.trim(),
    signatoryAuthorization: same ? null : v.signatoryAuthorization.trim(),
  };
}

function Section({ title, note, children }: { title: string; note?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="bg-surface border border-line rounded">
      <header className="px-5 py-3 border-b border-line">
        <h2 className="text-[15px] font-semibold text-fg">{title}</h2>
        {note && <p className="text-xs text-muted mt-0.5">{note}</p>}
      </header>
      <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
    </section>
  );
}

/**
 * Form doanh nghiệp dùng chung cho màn tạo doanh nghiệp và Cài đặt:
 * thông tin doanh nghiệp, người đại diện theo pháp luật, người ký hợp đồng, người quản lý tài khoản.
 */
export function TenantForm({
  tenant,
  account,
  readOnly = false,
  actions,
  onSubmit,
}: {
  tenant?: TenantDto;
  account: { name: string; email: string; role: string };
  readOnly?: boolean;
  /** Các nút cuối form (nút submit phải có type="submit"). */
  actions?: React.ReactNode;
  onSubmit: (data: CreateTenantRequest) => Promise<void>;
}) {
  const [v, setV] = React.useState<Values>(() => fromTenant(tenant));
  const [errors, setErrors] = React.useState<Partial<Record<keyof Values, string>>>({});
  const listId = React.useId();

  const field = (key: Exclude<keyof Values, "signatorySameAsRepresentative">) => ({
    value: v[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setV((p) => ({ ...p, [key]: e.target.value })),
    error: errors[key],
    disabled: readOnly,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(v);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    await onSubmit(toRequest(v));
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <datalist id={listId}>
        {TITLE_SUGGESTIONS.map((t) => (
          <option key={t} value={t} />
        ))}
      </datalist>

      <Section title="Thông tin doanh nghiệp">
        <Input label="Tên doanh nghiệp" required maxLength={200} containerClassName="sm:col-span-2" {...field("name")} />
        <Input label="Mã số thuế" placeholder="10 hoặc 13 chữ số" {...field("taxCode")} />
        <Input label="Số điện thoại" inputMode="tel" {...field("phone")} />
        <Input label="Email liên hệ" type="email" {...field("contactEmail")} />
        <Input label="Địa chỉ trụ sở" {...field("address")} />
      </Section>

      <Section title="Người đại diện theo pháp luật" note="Ghi như trên giấy chứng nhận đăng ký doanh nghiệp.">
        <Input label="Họ và tên" required {...field("representativeName")} />
        <Input label="Chức vụ" required list={listId} {...field("representativeTitle")} />
        <Input
          label="Email"
          type="email"
          required
          containerClassName="sm:col-span-2"
          helperText="Thư mời ký và mã OTP sẽ gửi tới email này khi người đại diện trực tiếp ký."
          {...field("representativeEmail")}
        />
      </Section>

      <Section title="Người ký hợp đồng">
        <label className="sm:col-span-2 flex items-start gap-2.5 text-sm text-fg cursor-pointer">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 accent-primary"
            checked={v.signatorySameAsRepresentative}
            disabled={readOnly}
            onChange={(e) => setV((p) => ({ ...p, signatorySameAsRepresentative: e.target.checked }))}
          />
          <span>
            Người đại diện theo pháp luật trực tiếp ký
            <span className="block text-xs text-muted">Bỏ chọn nếu hợp đồng do người được ủy quyền ký thay.</span>
          </span>
        </label>
        {!v.signatorySameAsRepresentative && (
          <>
            <Input label="Họ và tên người ký" required {...field("signatoryName")} />
            <Input label="Chức vụ" required list={listId} {...field("signatoryTitle")} />
            <Input label="Email người ký" type="email" required {...field("signatoryEmail")} />
            <Input
              label="Căn cứ ủy quyền"
              required
              placeholder="Số và ngày của giấy ủy quyền"
              helperText="Ví dụ: Giấy ủy quyền số 01/2026/UQ ngày 02/12/2026. Dòng này được ghi vào hợp đồng."
              {...field("signatoryAuthorization")}
            />
          </>
        )}
      </Section>

      <Section
        title="Người quản lý tài khoản"
        note="Người thao tác trên hệ thống: soạn, duyệt và gửi hợp đồng. Không nhất thiết là người ký."
      >
        <Input label="Họ và tên" value={account.name} disabled readOnly />
        <Input label="Email" value={account.email} disabled readOnly />
        <Input label="Vai trò" value={account.role} disabled readOnly />
      </Section>

      {actions && <div className="flex items-center justify-end gap-3">{actions}</div>}
    </form>
  );
}
