"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  BookOpenCheck,
  FilePenLine,
  FileText,
  Layers,
  Maximize2,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { ContractThumbnail } from "@/components/contract-thumbnail";
import { templatesApi, type TemplateSummary } from "@/lib/api/templates";
import {
  buildFormattedContractFromBlueprint,
  contractLineKind,
  splitCover,
  parseTemplateIntoBlueprint,
  REFERENCE_TEMPLATES,
  registerVariableLabel,
  resolveFieldArticle,
  slugifyVariableName,
  VARIABLE_LABELS,
  type ContractBlueprint,
  type FieldSection,
  type TemplateClauseItem,
  type TemplateFieldItem,
} from "@/lib/contract-format";
import { CONTRACT_LINE_CLASS, ContractCover } from "@/components/contract-cover";
import { SkeletonBuilder } from "@/components/skeleton-builder";
import { fourPartSkeleton, isSkeleton, parseSkeleton, skeletonCover, type SkeletonNode } from "@/lib/contract-skeleton";
import { ApiError } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { useWorkspace } from "@/lib/workspace-context";
import { formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";

const SECTION_META: {
  id: FieldSection;
  roman: string;
  addButtonLabel: string;
  title: string;
  hint: string;
  placeholder: string;
  QuickSuggestions: string[];
}[] = [
    {
      id: "partyA",
      roman: "I",
      addButtonLabel: "Thêm vào Bên A",
      title: "Phần 1 · Thông tin Bên A (Doanh nghiệp của bạn)",
      hint: "Các thông tin pháp nhân của Bên A sẽ tự động xếp ở đầu hợp đồng.",
      placeholder: "VD: Số tài khoản ngân hàng Bên A, Chức vụ đại diện...",
      QuickSuggestions: [
        "Tên doanh nghiệp (Bên A)",
        "Mã số thuế Bên A",
        "Người đại diện pháp luật Bên A",
        "Chức vụ đại diện Bên A",
        "Địa chỉ trụ sở Bên A",
        "Số tài khoản Bên A",
        "Ngân hàng Bên A",
      ],
    },
    {
      id: "partyB",
      roman: "II",
      addButtonLabel: "Thêm vào Bên B",
      title: "Phần 1 · Thông tin Bên B (Đối tác / Khách hàng)",
      hint: "Các thông tin của Bên B tự động xếp ngay dưới Bên A trong Phần 1.",
      placeholder: "VD: Địa chỉ giao hàng, Số điện thoại Bên B, Số CCCD...",
      QuickSuggestions: [
        "Tên đối tác / Khách hàng (Bên B)",
        "Mã số thuế Bên B",
        "Số CCCD Bên B",
        "Người đại diện Bên B",
        "Địa chỉ liên hệ Bên B",
        "Số điện thoại Bên B",
      ],
    },
    {
      id: "transaction",
      roman: "III",
      addButtonLabel: "Thêm vào Phần 4",
      title: "Phần 4 · Điều kiện cụ thể của hợp đồng",
      hint: "Các mục thông tin giao dịch (công việc, giá trị, thời hạn, thanh toán...) tự động xếp vào từng Điều ở Phần 4 của bản A4.",
      placeholder: "VD: Biển số xe, Số khung, Màu sơn, Tiền đặt cọc đợt 1...",
      QuickSuggestions: [
        "Tổng giá trị hợp đồng (VNĐ)",
        "Ngày bắt đầu hiệu lực",
        "Thời hạn thực hiện hợp đồng",
        "Phương thức & tiến độ thanh toán",
        "Thời hạn bảo hành",
        "Địa điểm bàn giao",
      ],
    },
  ];

/** Dòng mẫu trong bản xem trước: mỗi ô cần điền hiện bằng tên tiếng Việt. */
function renderTemplateLine(line: string): React.ReactNode {
  return line.split(/(\{\{[a-zA-Z0-9_]+\}\})/g).map((part, i) => {
    if (!/^\{\{.+\}\}$/.test(part)) return <React.Fragment key={i}>{part}</React.Fragment>;
    const key = part.slice(2, -2);
    return (
      <span
        key={i}
        className="inline-block px-1.5 py-0.5 mx-0.5 rounded-sm bg-selected text-primary border border-primary/30 font-sans font-semibold text-[11px]"
      >
        [{VARIABLE_LABELS[key] ?? key.replace(/_/g, " ")}]
      </span>
    );
  });
}

export default function TemplatesPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { data, error, isLoading, reload, mutate } = useApi("templates", templatesApi.list);
  // Backend chỉ cho chủ doanh nghiệp và quản lý hợp đồng thêm, sửa, xóa mẫu; nhân viên xem và dùng.
  const canManage = useWorkspace().currentRole !== "Employee";

  const [search, setSearch] = React.useState("");
  const [expandedVarIds, setExpandedVarIds] = React.useState<Record<string, boolean>>({});
  const [isPreviewExpanded, setIsPreviewExpanded] = React.useState(false);
  const [previewZoom, setPreviewZoom] = React.useState(1);
  const [targetPart4Article, setTargetPart4Article] = React.useState<number>(6);
  const [categoryFilter, setCategoryFilter] = React.useState<string>("all");
  const [activeTab, setActiveTab] = React.useState<"saved" | "library" | "builder" | "skeleton">("saved");
  // Khung tự dựng đang mở. Giữ trình dựng khi đổi tab để không mất phần đang làm.
  const [skeleton, setSkeleton] = React.useState<{ session: number; id: string | null; name: string; tree: SkeletonNode[]; cover: boolean } | null>(null);
  const [isSavingSkeleton, setIsSavingSkeleton] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);

  // State của Trình thiết kế hợp đồng tự động (không cần {})
  const defaultRef = REFERENCE_TEMPLATES[0];
  const [name, setName] = React.useState(defaultRef.name);
  // shortcut: Căn cứ pháp lý chỉ giữ theo mẫu nạp vào, chưa có ô sửa trong trình thiết kế
  const [legalBasis, setLegalBasis] = React.useState<string[]>(defaultRef.legalBasis);
  const [partyATitle, setPartyATitle] = React.useState(defaultRef.partyATitle);
  const [partyBTitle, setPartyBTitle] = React.useState(defaultRef.partyBTitle);
  const [fields, setFields] = React.useState<TemplateFieldItem[]>(defaultRef.fields);
  const [clauses, setClauses] = React.useState<TemplateClauseItem[]>(defaultRef.clauses);

  // Ô nhập thêm trường mới cho từng mục
  const [newFieldText, setNewFieldText] = React.useState<Record<FieldSection, string>>({
    partyA: "",
    partyB: "",
    transaction: "",
  });

  const [isSaving, setIsSaving] = React.useState(false);
  const [isLoadingEdit, setIsLoadingEdit] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<TemplateSummary | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const editorRef = React.useRef<HTMLDivElement>(null);

  // Văn bản hợp đồng chuẩn A4 được tự động dàn trang: bìa rồi Phần 1 -> 4
  const formattedContent = React.useMemo(
    () =>
      buildFormattedContractFromBlueprint({
        name,
        legalBasis,
        partyATitle,
        partyBTitle,
        fields,
        clauses,
      }),
    [name, legalBasis, partyATitle, partyBTitle, fields, clauses],
  );

  const categories = React.useMemo(
    () => ["all", ...Array.from(new Set(REFERENCE_TEMPLATES.map((t) => t.category)))],
    [],
  );

  const filteredReferences = React.useMemo(
    () =>
      REFERENCE_TEMPLATES.filter(
        (t) => categoryFilter === "all" || t.category === categoryFilter,
      ),
    [categoryFilter],
  );

  const rows = (data ?? []).filter((t) =>
    t.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const loadBlueprintToBuilder = (bp: ContractBlueprint) => {
    setEditingId(null);
    setName(bp.name);
    setLegalBasis(bp.legalBasis);
    setPartyATitle(bp.partyATitle);
    setPartyBTitle(bp.partyBTitle);
    setFields(bp.fields.map((f) => ({ ...f })));
    setClauses(bp.clauses.map((c) => ({ ...c })));
    setActiveTab("builder");
    toast(`Đã nạp mẫu "${bp.name}" vào trình thiết kế.`, "info");
  };

  const addFieldToSection = (section: FieldSection, rawLabel: string) => {
    const cleanLabel = rawLabel.trim();
    if (!cleanLabel) {
      toast("Vui lòng nhập tên thông tin cần thêm.", "error");
      return;
    }

    const baseKey = slugifyVariableName(cleanLabel);
    if (!baseKey) {
      toast("Tên thông tin không hợp lệ.", "error");
      return;
    }

    const prefix = section === "partyA" ? "ben_a_" : section === "partyB" ? "ben_b_" : "";
    const candidateKey =
      baseKey.includes("ben_a") || baseKey.includes("ben_b")
        ? baseKey
        : `${prefix}${baseKey}`;

    if (fields.some((f) => f.key === candidateKey)) {
      toast(`Trường "${cleanLabel}" đã có trong hợp đồng.`, "info");
      return;
    }

    registerVariableLabel(candidateKey, cleanLabel);
    const resolvedArticle =
      section === "transaction"
        ? Math.min(Math.max(1, targetPart4Article), Math.max(1, clauses.length))
        : undefined;
    setFields((prev) => [
      ...prev,
      { key: candidateKey, label: cleanLabel, section, ...(resolvedArticle ? { article: resolvedArticle } : {}) },
    ]);
    setNewFieldText((prev) => ({ ...prev, [section]: "" }));
  };

  const setFieldArticle = (key: string, article: number) => {
    setFields((prev) => prev.map((f) => (f.key === key ? { ...f, article } : f)));
  };

  const removeField = (key: string) => {
    setFields((prev) => prev.filter((f) => f.key !== key));
  };

  const moveFieldWithinSection = (key: string, dir: -1 | 1) => {
    setFields((prev) => {
      const targetField = prev.find((f) => f.key === key);
      if (!targetField) return prev;
      const sectionItems = prev.filter((f) => f.section === targetField.section);
      const idxInSec = sectionItems.findIndex((f) => f.key === key);
      const swapIdx = idxInSec + dir;
      if (swapIdx < 0 || swapIdx >= sectionItems.length) return prev;

      const idxA = prev.findIndex((f) => f.key === sectionItems[idxInSec].key);
      const idxB = prev.findIndex((f) => f.key === sectionItems[swapIdx].key);
      const next = [...prev];
      [next[idxA], next[idxB]] = [next[idxB], next[idxA]];
      return next;
    });
  };

  const updateClause = (idx: number, patch: Partial<TemplateClauseItem>) => {
    setClauses((prev) => prev.map((c, i) => (i === idx ? { ...c, ...patch } : c)));
  };

  const addClause = () => {
    setClauses((prev) => [
      ...prev,
      {
        title: `ĐIỀU ${prev.length + 1}. ĐIỀU KHOẢN BỔ SUNG`,
        body: "Hai bên thỏa thuận thực hiện nghiêm túc các cam kết tại điều khoản này.",
      },
    ]);
  };

  const removeClause = (idx: number) => {
    setClauses((prev) => prev.filter((_, i) => i !== idx));
  };

  /** Mở trình dựng khung; đang có khung dở thì hỏi trước khi thay. */
  const openSkeleton = (id: string | null, name: string, tree: SkeletonNode[], cover = true) => {
    if (skeleton && !window.confirm("Bỏ khung đang dựng dở (phần chưa lưu sẽ mất)?")) return;
    setSkeleton((prev) => ({ session: (prev?.session ?? 0) + 1, id, name, tree, cover }));
    setActiveTab("skeleton");
  };

  const saveSkeleton = async (name: string, content: string) => {
    if (!skeleton) return;
    setIsSavingSkeleton(true);
    try {
      if (skeleton.id) {
        const updated = await templatesApi.update(skeleton.id, { name, content });
        mutate((list) => list.map((t) => (t.id === skeleton.id ? updated : t)));
      } else {
        const created = await templatesApi.create({ name, content });
        mutate((list) => [created, ...list]);
      }
      setSkeleton(null);
      setActiveTab("saved");
      toast("Đã lưu khung vào mẫu của doanh nghiệp. Bấm Soạn hợp đồng để dùng.", "success");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Không lưu được khung hợp đồng.", "error");
    } finally {
      setIsSavingSkeleton(false);
    }
  };

  const handleEdit = async (tpl: TemplateSummary) => {
    setIsLoadingEdit(true);
    try {
      const detail = await templatesApi.get(tpl.id);
      if (isSkeleton(detail.content)) {
        openSkeleton(detail.id, detail.name, parseSkeleton(detail.content), skeletonCover(detail.content));
        return;
      }
      const parsed = parseTemplateIntoBlueprint(detail.name, detail.content);
      setEditingId(detail.id);
      setName(detail.name);
      setLegalBasis(parsed.legalBasis);
      setPartyATitle(parsed.partyATitle);
      setPartyBTitle(parsed.partyBTitle);
      setFields(parsed.fields);
      setClauses(parsed.clauses);
      setActiveTab("builder");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Không tải được nội dung mẫu.", "error");
    } finally {
      setIsLoadingEdit(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast("Vui lòng nhập tên mẫu hợp đồng.", "error");
      return;
    }
    if (fields.length === 0) {
      toast("Vui lòng giữ ít nhất 1 trường thông tin trong mẫu hợp đồng.", "error");
      return;
    }

    setIsSaving(true);
    try {
      if (editingId) {
        const updated = await templatesApi.update(editingId, {
          name: name.trim(),
          content: formattedContent,
        });
        mutate((list) => list.map((t) => (t.id === editingId ? updated : t)));
        setEditingId(null);
        setActiveTab("saved");
        toast("Đã cập nhật và tự động dàn trang lại mẫu hợp đồng.", "success");
      } else {
        const created = await templatesApi.create({
          name: name.trim(),
          content: formattedContent,
        });
        mutate((list) => [created, ...list]);
        setActiveTab("saved");
        toast("Đã lưu mẫu hợp đồng vào thư viện của doanh nghiệp.", "success");
      }
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Không lưu được mẫu hợp đồng.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await templatesApi.remove(deleteTarget.id);
      mutate((list) => list.filter((t) => t.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) setEditingId(null);
      setDeleteTarget(null);
      toast("Đã xóa mẫu hợp đồng.", "success");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Không xóa được mẫu hợp đồng.", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Thư viện & Thiết kế Mẫu hợp đồng"
        description={`Tham khảo ${REFERENCE_TEMPLATES.length} mẫu hợp đồng xây dựng hoặc tự thêm mục thông tin — hệ thống tự động dàn trang chuẩn pháp lý A4 mà không cần dùng ký tự {}`}
        actions={
          canManage ? (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                leftIcon={<FilePenLine className="w-4 h-4" aria-hidden="true" />}
                onClick={() => {
                  loadBlueprintToBuilder(REFERENCE_TEMPLATES[0]);
                }}
              >
                Thiết kế từ mẫu
              </Button>
              <Button
                variant="primary"
                leftIcon={<Plus className="w-4 h-4" aria-hidden="true" />}
                onClick={() => (skeleton ? setActiveTab("skeleton") : openSkeleton(null, "", []))}
              >
                Hợp đồng trống
              </Button>
            </div>
          ) : undefined
        }
      />

      {/* THANH CHUYỂN CHẾ ĐỘ LÀM VIỆC */}
      <div className="flex flex-wrap items-center gap-1 border-b border-[#E6E4DC]">
        {(
          [
            { id: "saved", label: `Mẫu của doanh nghiệp (${data?.length ?? 0})` },
            { id: "library", label: `Kho mẫu xây dựng (${REFERENCE_TEMPLATES.length})` },
            { id: "builder", label: editingId ? "Đang sửa mẫu" : "Trình thiết kế mẫu" },
            { id: "skeleton", label: "Tự dựng khung" },
          ] as const
        )
          .filter((tab) => canManage || (tab.id !== "builder" && tab.id !== "skeleton"))
          .map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-xs sm:text-sm border-b-2 transition-colors cursor-pointer ${
              activeTab === tab.id
                ? "border-[#1B4332] text-[#1A2922] font-bold"
                : "border-transparent text-[#2E3B33] font-medium hover:text-[#1B4332]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* PHẦN 1: THƯ VIỆN MẪU HỢP ĐỒNG THÔNG DỤNG */}
      {activeTab === "library" && (
        <Card
          title="Kho mẫu hợp đồng xây dựng (Tham khảo & Dùng ngay)"
          icon={BookOpenCheck}
          actions={
            <div className="w-56">
              <Select
                label=""
                aria-label="Lọc theo nhóm hợp đồng"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">Tất cả nhóm ({REFERENCE_TEMPLATES.length} mẫu)</option>
                {categories
                  .filter((c) => c !== "all")
                  .map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
              </Select>
            </div>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredReferences.map((bp) => (
              <div
                key={bp.id}
                className="flex flex-col justify-between gap-3 p-4 rounded-sm border border-[#E6E4DC] bg-[#F5F4EF]/50 hover:border-[#1B4332]/50 transition-colors"
              >
                <div>
                  <div className="mb-3">
                    <ContractThumbnail title={bp.name} compact />
                  </div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <Badge className="bg-[#EFF5E8] text-[#1B4332]">{bp.category}</Badge>
                    <span className="text-[11px] font-semibold text-[#2E3B33]">
                      {bp.fields.length} mục thông tin
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#1A2922] leading-snug">{bp.name}</h3>
                  <p className="mt-1 text-xs text-[#2E3B33] line-clamp-2 leading-relaxed">{bp.summary}</p>
                </div>

                <div className="pt-2 border-t border-[#E6E4DC] flex items-center gap-2">
                  <Button
                    type="button"
                    variant="primary"
                    className="flex-1 text-xs"
                    onClick={() => router.push(`/app/contracts/new?templateId=ref:${bp.id}`)}
                  >
                    Dùng ngay
                  </Button>
                  {canManage && (
                    <Button
                      type="button"
                      variant="secondary"
                      className="text-xs"
                      onClick={() => loadBlueprintToBuilder(bp)}
                    >
                      Tùy chỉnh
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* PHẦN 2: DANH SÁCH MẪU ĐÃ LƯU CỦA DOANH NGHIỆP */}
      {activeTab === "saved" && (error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : (
        <Card
          title={
            isLoading
              ? "Mẫu hợp đồng đã lưu của doanh nghiệp"
              : `Mẫu hợp đồng đã lưu của doanh nghiệp (${data?.length ?? 0})`
          }
          icon={FileText}
          actions={
            <div className="w-64 [&_label]:sr-only">
              <Input
                label="Tìm mẫu"
                placeholder="Tìm theo tên mẫu..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search />}
              />
            </div>
          }
        >
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-72 rounded-sm border border-[#E6E4DC] bg-[#F5F4EF]/50 animate-pulse p-4"
                />
              ))}
            </div>
          ) : rows.length === 0 ? (
            <EmptyState
              icon={<FileText />}
              title={
                search
                  ? "Không có mẫu khớp từ khóa"
                  : "Chưa có mẫu riêng nào trong danh sách doanh nghiệp"
              }
              description={
                canManage
                  ? `Bấm 'Tùy chỉnh' ở một trong ${REFERENCE_TEMPLATES.length} mẫu trong kho mẫu xây dựng rồi lưu lại thành mẫu của doanh nghiệp.`
                  : "Chủ doanh nghiệp hoặc quản lý hợp đồng là người lưu mẫu. Bạn vẫn soạn được hợp đồng từ kho mẫu xây dựng."
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {rows.map((t) => {
                const isExpanded = Boolean(expandedVarIds[t.id]);
                const maxVisible = 4;
                const visibleVars = isExpanded ? t.variables : t.variables.slice(0, maxVisible);
                const hiddenCount = Math.max(0, t.variables.length - maxVisible);

                return (
                  <div
                    key={t.id}
                    className="flex flex-col justify-between gap-3 p-4 rounded-sm border border-[#E6E4DC] bg-[#F5F4EF]/50 hover:border-[#1B4332]/50 transition-colors"
                  >
                    <div className="flex flex-col gap-2.5">
                      <ContractThumbnail title={t.name} compact />

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <Badge className="bg-[#EFF5E8] text-[#1B4332]">
                          {t.variables.length} trường thông tin
                        </Badge>
                        <span className="text-[11px] font-medium text-[#2E3B33]/80 tabular-nums">
                          {formatDateTime(t.updatedAt)}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-[#1A2922] leading-snug line-clamp-2">
                        {t.name}
                      </h3>

                      {t.variables.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {visibleVars.map((v) => (
                            <span
                              key={v}
                              className="inline-flex items-center px-2 py-0.5 rounded-sm bg-[#EFF5E8] border border-[#DCE6D5] text-[#1B4332] text-[11px] font-medium"
                            >
                              {VARIABLE_LABELS[v] ?? (/^[co]_\d+$/.test(v) ? "Ô tự đặt" : v.replace(/_/g, " "))}
                            </span>
                          ))}
                          {hiddenCount > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedVarIds((prev) => ({
                                  ...prev,
                                  [t.id]: !prev[t.id],
                                }))
                              }
                              className="inline-flex items-center px-2 py-0.5 rounded-sm bg-white border border-[#E6E4DC] text-[#1B4332] hover:border-[#1B4332]/40 text-[11px] font-semibold cursor-pointer transition-colors"
                            >
                              {isExpanded ? "Thu gọn" : `+${hiddenCount} mục khác`}
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-[#E6E4DC] flex items-center gap-2">
                      <Link href={`/app/contracts/new?templateId=${t.id}`} className="flex-1">
                        <Button variant="primary" className="w-full text-xs">
                          Soạn hợp đồng
                        </Button>
                      </Link>
                      {canManage && (
                        <>
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            aria-label={`Sửa mẫu ${t.name}`}
                            disabled={isLoadingEdit}
                            onClick={() => handleEdit(t)}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            aria-label={`Xóa mẫu ${t.name}`}
                            onClick={() => setDeleteTarget(t)}
                          >
                            <Trash2 className="w-3.5 h-3.5 text-danger" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      ))}

      {activeTab === "skeleton" && !skeleton && (
        <Card title="Tạo hợp đồng mới" icon={Layers}>
          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted">
              Tự dựng khung rồi lưu lại dùng nhiều lần. Khung đã lưu nằm ở tab Mẫu của doanh nghiệp, bấm bút chì để sửa.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" onClick={() => openSkeleton(null, "", [])}>
                Trang trống
              </Button>
              <Button variant="secondary" onClick={() => openSkeleton(null, "", fourPartSkeleton())}>
                Khung 4 phần dựng sẵn
              </Button>
            </div>
          </div>
        </Card>
      )}
      {skeleton && (
        <div className={activeTab === "skeleton" ? "flex flex-col gap-3" : "hidden"}>
          <div className="flex justify-end">
            <Button
              variant="ghost"
              leftIcon={<X className="w-4 h-4" aria-hidden="true" />}
              onClick={() => {
                if (window.confirm("Đóng khung đang dựng? Phần chưa lưu sẽ mất.")) setSkeleton(null);
              }}
            >
              Đóng khung này
            </Button>
          </div>
          <SkeletonBuilder
            key={skeleton.session}
            initialName={skeleton.name}
            initialTree={skeleton.tree}
            initialCover={skeleton.cover}
            isSaving={isSavingSkeleton}
            renderLine={renderTemplateLine}
            onSave={saveSkeleton}
            onError={(message) => toast(message, "error")}
          />
        </div>
      )}

      {/* PHẦN 3: TRÌNH THIẾT KẾ MẪU HỢP ĐỒNG TỰ ĐỘNG DÀN TRANG */}
      {activeTab === "builder" && (() => {
        const renderA4Paper = (expanded = false) => {
          const { cover, body } = splitCover(formattedContent);
          return (
            <div
              style={
                expanded
                  ? {
                      width: `${Math.round(794 * previewZoom)}px`,
                      fontSize: `${Math.round(13 * previewZoom * 10) / 10}px`,
                      padding: `${Math.round(40 * previewZoom)}px ${Math.round(48 * previewZoom)}px`,
                    }
                  : undefined
              }
              className={
                expanded
                  ? "mx-auto bg-white text-slate-900 border border-[#D8D5CB] shadow-md font-sans leading-relaxed flex flex-col justify-between transition-[width,padding] duration-150"
                  : "rounded-md border-2 border-line-strong bg-white text-slate-900 p-6 shadow-sm font-sans text-xs leading-relaxed max-h-[680px] overflow-y-auto flex flex-col justify-between"
              }
            >
              <div className="flex flex-col gap-1">
                {cover && (
                  <>
                    <p className="text-center font-bold text-[12px] uppercase tracking-wide">
                      CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
                    </p>
                    <p className="text-center font-semibold text-[11.5px] underline underline-offset-4">
                      Độc lập - Tự do - Hạnh phúc
                    </p>
                    <ContractCover lines={cover} renderLine={renderTemplateLine} />
                    <hr className="border-dashed border-neutral-300 mb-2" />
                  </>
                )}
                {body.split(/\r?\n/).map((line, lineIdx) => {
                  const trimmed = line.trim();
                  if (!trimmed) return <div key={lineIdx} className="h-1.5" />;

                  const upper = trimmed.toUpperCase();
                  if (upper === "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM") {
                    return (
                      <p key={lineIdx} className="text-center font-bold text-[12px] uppercase tracking-wide">
                        {trimmed}
                      </p>
                    );
                  }
                  if (trimmed === "Độc lập - Tự do - Hạnh phúc") {
                    return (
                      <p
                        key={lineIdx}
                        className="text-center font-semibold text-[11.5px] underline underline-offset-4 mb-2"
                      >
                        {trimmed}
                      </p>
                    );
                  }
                  const isDocTitle =
                    upper === (name || "HỢP ĐỒNG GIAO DỊCH").trim().toUpperCase() ||
                    (/^(HỢP ĐỒNG|THỎA THUẬN|BIÊN BẢN|PHỤ LỤC)\s+/i.test(trimmed) &&
                      trimmed.length < 95 &&
                      !trimmed.endsWith(".") &&
                      !trimmed.endsWith(":"));

                  if (isDocTitle) {
                    return (
                      <p
                        key={lineIdx}
                        className="text-center font-bold text-[14px] uppercase text-[#1B4332] my-2"
                      >
                        {trimmed}
                      </p>
                    );
                  }

                  return (
                    <p key={lineIdx} className={CONTRACT_LINE_CLASS[contractLineKind(trimmed)]}>
                      {renderTemplateLine(line)}
                    </p>
                  );
                })}
              </div>

              <div className="mt-6 pt-4 border-t border-neutral-200 grid grid-cols-2 gap-4 text-center font-sans text-[10px] text-neutral-700">
                <div>
                  <p className="font-bold uppercase text-black">ĐẠI DIỆN BÊN A</p>
                  <p className="italic text-neutral-500">(Đại diện Bên A ký số)</p>
                  <div className="h-12" />
                </div>
                <div>
                  <p className="font-bold uppercase text-black">ĐẠI DIỆN BÊN B</p>
                  <p className="italic text-neutral-500">(Đối tác ký số xác nhận)</p>
                  <div className="h-12" />
                </div>
              </div>
            </div>
          );
        };

        return (
          <>
      <div ref={editorRef} className="grid grid-cols-1 lg:grid-cols-12 gap-5 scroll-mt-20 items-start">
        <Card
          title={
            editingId
              ? "Chỉnh sửa cấu trúc mẫu hợp đồng (Tự động dàn trang)"
              : "Tùy chỉnh & Tạo mẫu hợp đồng theo trình tự tự động"
          }
          icon={Layers}
          className="lg:col-span-6"
          actions={
            editingId ? (
              <Button
                variant="ghost"
                leftIcon={<X className="w-4 h-4" aria-hidden="true" />}
                onClick={() => setEditingId(null)}
              >
                Hủy sửa
              </Button>
            ) : undefined
          }
        >
          <form onSubmit={handleSave} className="flex flex-col gap-5">
            <Input
              label="Tên hợp đồng (Sẽ in hoa ở giữa trang A4)"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: HỢP ĐỒNG MUA BÁN XE Ô TÔ"
            />

            {/* TRÌNH TỰ ĐỒNG BỘ VỚI BẢN A4: PHẦN 1 (BÊN A, BÊN B) -> PHẦN 3 (ĐIỀU KIỆN CHUNG) -> PHẦN 4 (ĐIỀU KIỆN CỤ THỂ) */}
            {(() => {
              const renderSectionBox = (sec: (typeof SECTION_META)[number]) => {
                const secFields = fields.filter((f) => f.section === sec.id);
                const existingLabels = new Set(secFields.map((f) => f.label.toLowerCase()));
                const availableSuggestions = sec.QuickSuggestions.filter(
                  (s) => !existingLabels.has(s.toLowerCase()),
                );

                return (
                  <div
                    key={sec.id}
                    className="p-4 rounded-lg border border-line bg-page flex flex-col gap-3"
                  >
                    <div>
                      <h4 className="text-sm font-bold text-fg">{sec.title}</h4>
                      <p className="text-xs text-muted">{sec.hint}</p>
                    </div>

                    {/* Danh sách các mục thông tin hiện có trong nhóm này */}
                    {secFields.length === 0 ? (
                      <p className="text-xs text-muted italic">
                        Chưa có mục thông tin nào trong phần này.
                      </p>
                    ) : (
                      <ul className="flex flex-col gap-1.5">
                        {secFields.map((f, idx) => (
                          <li
                            key={f.key}
                            className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-md border border-line bg-surface text-sm"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="w-5 h-5 rounded-sm bg-selected text-primary text-xs font-bold flex items-center justify-center shrink-0">
                                {idx + 1}
                              </span>
                              <span className="font-medium text-fg truncate">{f.label}</span>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {sec.id === "transaction" && clauses.length > 0 && (
                                <select
                                  aria-label={`Chọn điều cho ${f.label}`}
                                  value={resolveFieldArticle(f, clauses)}
                                  onChange={(e) => setFieldArticle(f.key, Number(e.target.value))}
                                  className="h-7 max-w-[140px] px-1.5 rounded-sm border border-line bg-page text-[11px] font-medium text-primary focus:outline-none focus:border-primary cursor-pointer"
                                  title="Chọn Điều trong Phần 4 để xếp mục này vào"
                                >
                                  {clauses.map((cl, cIdx) => {
                                    const shortTitle = cl.title.replace(/^ĐIỀU\s+\d+\.\s*/i, "");
                                    return (
                                      <option key={cIdx} value={cIdx + 1}>
                                        Điều {cIdx + 1}: {shortTitle}
                                      </option>
                                    );
                                  })}
                                </select>
                              )}
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveFieldWithinSection(f.key, -1)}
                                className="p-1 text-muted hover:text-fg disabled:opacity-30 cursor-pointer"
                                title="Đưa lên trên"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === secFields.length - 1}
                                onClick={() => moveFieldWithinSection(f.key, 1)}
                                className="p-1 text-muted hover:text-fg disabled:opacity-30 cursor-pointer"
                                title="Đưa xuống dưới"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeField(f.key)}
                                className="p-1 text-muted hover:text-danger cursor-pointer"
                                title="Bỏ mục này"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Ô gõ tiếng Việt để thêm mục thông tin mới */}
                    <div className="flex flex-col sm:flex-row gap-2">
                      {sec.id === "transaction" && clauses.length > 0 && (
                        <select
                          aria-label="Chọn điều để thêm chi tiết"
                          value={Math.min(targetPart4Article, clauses.length)}
                          onChange={(e) => setTargetPart4Article(Number(e.target.value))}
                          className="h-9 sm:w-44 px-2.5 rounded-md border border-line-strong bg-surface text-xs font-medium text-fg focus:outline-none focus:border-primary cursor-pointer"
                          title="Chọn Điều trong Phần 4 mà mục mới sẽ chi tiết"
                        >
                          {clauses.map((cl, cIdx) => {
                            const shortTitle = cl.title.replace(/^ĐIỀU\s+\d+\.\s*/i, "");
                            return (
                              <option key={cIdx} value={cIdx + 1}>
                                Điều {cIdx + 1}: {shortTitle}
                              </option>
                            );
                          })}
                        </select>
                      )}
                      <input
                        type="text"
                        value={newFieldText[sec.id]}
                        onChange={(e) =>
                          setNewFieldText((prev) => ({ ...prev, [sec.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addFieldToSection(sec.id, newFieldText[sec.id]);
                          }
                        }}
                        placeholder={sec.placeholder}
                        className="flex-1 h-9 px-3 rounded-md border border-line-strong bg-surface text-xs text-fg placeholder:text-muted focus:outline-none focus:border-primary"
                      />
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => addFieldToSection(sec.id, newFieldText[sec.id])}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {sec.addButtonLabel}
                      </Button>
                    </div>

                    {/* Các nút gợi ý 1 chạm nếu chưa có */}
                    {availableSuggestions.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[11px] text-muted">Gợi ý thêm nhanh:</span>
                        {availableSuggestions.map((sug) => (
                          <button
                            key={sug}
                            type="button"
                            onClick={() => addFieldToSection(sec.id, sug)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border border-primary/25 bg-surface hover:bg-selected text-[11px] font-medium text-primary cursor-pointer"
                          >
                            <Plus className="w-2.5 h-2.5" />
                            {sug}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              };

              return (
                <>
                  {renderSectionBox(SECTION_META[0])}
                  {renderSectionBox(SECTION_META[1])}

                  {/* PHẦN 3: ĐIỀU KIỆN CHUNG CỦA HỢP ĐỒNG */}
                  <div className="p-4 rounded-lg border border-line bg-page flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-fg">
                          Phần 3 · Điều kiện chung của hợp đồng
                        </h4>
                        <p className="text-xs text-muted">
                          Các điều khoản pháp lý nằm ở Phần 3, trước Phần 4 (Điều kiện cụ thể).
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        leftIcon={<Plus className="w-3.5 h-3.5" />}
                        onClick={addClause}
                      >
                        Thêm điều khoản
                      </Button>
                    </div>

                    <div className="flex flex-col gap-3">
                      {clauses.map((cl, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-md border border-line bg-surface flex flex-col gap-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="text"
                              value={cl.title}
                              onChange={(e) => updateClause(idx, { title: e.target.value })}
                              className="flex-1 font-bold text-xs text-fg bg-transparent border-b border-transparent focus:border-primary focus:outline-none py-0.5"
                            />
                            {clauses.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeClause(idx)}
                                className="text-xs text-muted hover:text-danger cursor-pointer"
                              >
                                Xóa điều này
                              </button>
                            )}
                          </div>
                          <textarea
                            rows={2}
                            value={cl.body}
                            onChange={(e) => updateClause(idx, { body: e.target.value })}
                            className="w-full rounded-sm border border-line bg-page p-2 text-xs text-fg focus:outline-none focus:border-primary"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* PHẦN 4: ĐIỀU KIỆN CỤ THỂ CỦA HỢP ĐỒNG */}
                  {renderSectionBox(SECTION_META[2])}
                </>
              );
            })()}

            <div className="flex justify-end gap-2 pt-2 border-t border-line">
              <Button
                type="submit"
                variant="primary"
                isLoading={isSaving}
                leftIcon={<Sparkles className="w-4 h-4" aria-hidden="true" />}
              >
                {editingId ? "Cập nhật mẫu hợp đồng" : "Lưu vào mẫu của doanh nghiệp"}
              </Button>
            </div>
          </form>
        </Card>

        {/* CỘT PHẢI: TỜ HỢP ĐỒNG A4 ĐƯỢC TỰ ĐỘNG DÀN TRANG THEO ĐÚNG TRÌNH TỰ */}
        <div className="lg:col-span-6 lg:sticky lg:top-20 flex flex-col gap-4">
          <Card
            title="Bản xem trước Hợp đồng A4 (Tự động dàn trang)"
            icon={FileText}
            actions={
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />}
                onClick={() => {
                  setPreviewZoom(1);
                  setIsPreviewExpanded(true);
                }}
              >
                Phóng to
              </Button>
            }
          >
            {renderA4Paper(false)}
          </Card>
        </div>
      </div>

      <Dialog
        open={isPreviewExpanded}
        onClose={() => setIsPreviewExpanded(false)}
        title={`Xem trước hợp đồng: ${name || "Hợp đồng mới"}`}
        size="xl"
        className="max-w-5xl"
        footer={
          <div className="w-full flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1.5">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                aria-label="Thu nhỏ"
                disabled={previewZoom <= 0.75}
                onClick={() => setPreviewZoom((z) => Math.max(0.75, Math.round((z - 0.15) * 100) / 100))}
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </Button>
              <button
                type="button"
                onClick={() => setPreviewZoom(1)}
                className="px-2.5 py-1 text-xs font-semibold text-fg bg-surface border border-line rounded-sm hover:border-primary/40 cursor-pointer tabular-nums"
                title="Đặt lại 100%"
              >
                {Math.round(previewZoom * 100)}%
              </button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                aria-label="Phóng to thêm"
                disabled={previewZoom >= 1.5}
                onClick={() => setPreviewZoom((z) => Math.min(1.5, Math.round((z + 0.15) * 100) / 100))}
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </Button>
            </div>
            <Button variant="primary" onClick={() => setIsPreviewExpanded(false)}>
              Đóng
            </Button>
          </div>
        }
      >
        <div className="rounded-sm bg-[#EAE8E1] border border-line p-4 sm:p-6 max-h-[72vh] overflow-auto">
          {renderA4Paper(true)}
        </div>
      </Dialog>
          </>
        );
      })()}

      <Dialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Xóa mẫu hợp đồng"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)} disabled={isDeleting}>
              Hủy
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete} isLoading={isDeleting}>
              Xóa mẫu
            </Button>
          </>
        }
      >
        <p className="text-sm text-fg">
          Bạn có chắc muốn xóa mẫu <span className="font-semibold">{deleteTarget?.name}</span>? Các hợp đồng đã tạo từ mẫu này không bị ảnh hưởng.
        </p>
      </Dialog>
    </div>
  );
}
