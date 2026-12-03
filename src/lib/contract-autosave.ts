// Giữ nội dung đang soạn hợp đồng trong localStorage để không mất khi tải lại trang hoặc đóng tab.
// shortcut: lưu không mã hóa, chỉ trên một trình duyệt; cần đồng bộ nhiều máy thì chuyển sang bản nháp phía máy chủ.
import type { NewSigner } from "@/lib/api/contracts";
import type { TemplateClauseItem, TemplateFieldItem } from "@/lib/contract-format";

const PREFIX = "trustsign:contract-autosave:";
const TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface ContractAutosave {
  savedAt: number;
  selectedChoice: string;
  title: string;
  rawValues: Record<string, string>;
  fieldChoice: Record<string, string>;
  specUnits: Record<string, string>[];
  extraFields: TemplateFieldItem[];
  removedFieldKeys: string[];
  customClauses: TemplateClauseItem[] | null;
  endDateIso: string;
  signMode?: "each" | "joint" | null;
  signers: NewSigner[];
}

export function autosaveKey(userId: string, tenantId: string): string {
  return `${PREFIX}${userId}:${tenantId}`;
}

/** Trả null nếu chưa có, hỏng hoặc quá 7 ngày (bản hỏng/quá hạn bị xóa luôn). */
export function loadAutosave(key: string): ContractAutosave | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const data = JSON.parse(raw) as ContractAutosave;
    if (
      Date.now() - data.savedAt <= TTL_MS &&
      typeof data.selectedChoice === "string" &&
      data.rawValues &&
      Array.isArray(data.signers)
    ) {
      return data;
    }
    localStorage.removeItem(key);
  } catch {
    clearAutosave(key);
  }
  return null;
}

export function writeAutosave(key: string, data: Omit<ContractAutosave, "savedAt">): void {
  try {
    localStorage.setItem(key, JSON.stringify({ ...data, savedAt: Date.now() }));
  } catch {
    // Trình duyệt chặn hoặc đầy bộ nhớ: vẫn soạn bình thường, chỉ không có bản tự lưu.
  }
}

export function clearAutosave(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Trình duyệt chặn localStorage thì cũng không có gì để xóa.
  }
}

/** Gọi khi đăng xuất: không để thông tin hợp đồng lại trên máy. */
export function clearAllAutosaves(): void {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    // Như trên.
  }
}
