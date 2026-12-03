import { apiFetch } from "@/lib/api";
import { USE_MOCK, mockResponse } from "@/lib/mock";
import { mockDb } from "@/lib/mock/data";
import type { ContractStatus } from "@/components/ui/badge";

// Planned endpoints (FE-08): GET /api/verify/{contractCode}, POST /api/verify/file (multipart). Public.

export type VerifyOutcome = "Valid" | "Tampered" | "NotFound";

export interface VerifiedSignature {
  signerName: string;
  issuer: string;
  serial: string;
  signedAt: string;
  intact: boolean;
  certificateStatus: "Valid" | "Revoked";
  organization?: string | null;
  title?: string | null;
}

export interface VerifiedEvent {
  index: number;
  title: string;
  prevHash: string;
  hash: string;
  ok: boolean;
}

export interface VerifyResult {
  outcome: VerifyOutcome;
  contractCode: string | null;
  contractTitle: string | null;
  signatures: VerifiedSignature[];
  events: VerifiedEvent[];
  /** "FileHash": file không có chữ ký số, chỉ trùng mã băm bản đã lưu. */
  matchedBy?: "Signature" | "FileHash" | "Code" | null;
  /** File được lưu thêm sau chữ ký cuối nhưng nội dung trang không đổi. */
  changedAfterSigning?: boolean;
  /** Hiện trạng trong hệ thống, có thể mới hơn file đang kiểm. */
  contractStatus?: ContractStatus | null;
  signedCount?: number;
  signerCount?: number;
}

const notFound = (code: string | null): VerifyResult => ({
  outcome: "NotFound",
  contractCode: code,
  contractTitle: null,
  signatures: [],
  events: [],
});

export const verifyApi = {
  byCode(code: string): Promise<VerifyResult> {
    if (USE_MOCK) return mockResponse(mockDb.verifyResults[code.trim().toUpperCase()] ?? notFound(code), 600);
    return apiFetch<VerifyResult>(`/api/verify/${encodeURIComponent(code.trim())}`);
  },

  byFile(file: File): Promise<VerifyResult> {
    if (USE_MOCK) return mockResponse(Object.values(mockDb.verifyResults)[0], 900);
    const body = new FormData();
    body.append("file", file);
    return apiFetch<VerifyResult>("/api/verify/file", { method: "POST", body });
  },
};
