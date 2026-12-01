"use client";

import * as React from "react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  ClipboardPaste,
  GripVertical,
  Italic,
  Plus,
  Save,
  X,
} from "lucide-react";
import { ContractCover, ContractLine } from "@/components/contract-cover";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { splitCover } from "@/lib/contract-format";
import { toggleMark, type Align } from "@/lib/contract-style";
import {
  allNodes,
  buildSkeleton,
  canContain,
  COMMON_FIELDS,
  findNode,
  insertNode,
  moveNode,
  newNode,
  nextCustomKey,
  partyFields,
  patchNode,
  removeNode,
  shiftNode,
  skeletonFields,
  toggleAlign,
  type SkeletonNode,
} from "@/lib/contract-skeleton";
import { parseDocument, readContractFile } from "@/lib/contract-import";

interface PaletteBlock {
  id: string;
  label: string;
  group: "Cấu trúc" | "Thông tin các bên" | "Ô cần điền";
  make: (tree: SkeletonNode[]) => SkeletonNode[];
}

const PALETTE: PaletteBlock[] = [
  { id: "part", label: "Phần", group: "Cấu trúc", make: () => [newNode("part")] },
  { id: "article", label: "Điều", group: "Cấu trúc", make: () => [newNode("article")] },
  { id: "item", label: "Khoản / Mục con", group: "Cấu trúc", make: () => [newNode("item")] },
  { id: "text", label: "Đoạn văn (không số)", group: "Cấu trúc", make: () => [newNode("text")] },
  { id: "a", label: "Thông tin Bên A", group: "Thông tin các bên", make: (tree) => partyFields("a", tree) },
  { id: "b", label: "Thông tin Bên B", group: "Thông tin các bên", make: (tree) => partyFields("b", tree) },
  { id: "custom", label: "Ô tự đặt tên", group: "Ô cần điền", make: (tree) => [newNode("field", "", nextCustomKey(tree))] },
  ...COMMON_FIELDS.map((f): PaletteBlock => ({
    id: f.key,
    label: f.label,
    group: "Ô cần điền",
    make: (tree) => (allNodes(tree).some((n) => n.key === f.key) ? [] : [newNode("field", f.label, f.key)]),
  })),
];

const KIND_LABEL = { part: "Phần", article: "Điều", item: "Khoản", text: "Đoạn", field: "Ô điền" } as const;
const PLACEHOLDER = {
  part: "Tên phần, VD: Thông tin giao dịch",
  article: "Tên điều, VD: Giá hợp đồng",
  item: "Nội dung khoản… Gõ [tên ô] để chèn ô điền giữa câu.",
  text: "Đoạn văn không đánh số… Gõ [tên ô] để chèn ô điền.",
  field: "Tên ô cần điền, VD: Biển số xe",
} as const;

const ALIGN_BUTTONS: { align: Align; label: string; Icon: typeof AlignLeft }[] = [
  { align: "left", label: "Căn trái", Icon: AlignLeft },
  { align: "center", label: "Căn giữa", Icon: AlignCenter },
  { align: "right", label: "Căn phải", Icon: AlignRight },
  { align: "justify", label: "Căn đều hai bên", Icon: AlignJustify },
];
const toolClass = (active: boolean) =>
  `rounded-sm border p-1 cursor-pointer ${active ? "border-primary bg-selected text-primary" : "border-line text-muted hover:text-fg"}`;

type Drag = { block: PaletteBlock } | { id: string };

export function SkeletonBuilder({
  initialName,
  initialTree,
  initialCover,
  isSaving,
  renderLine,
  onSave,
  onError,
}: {
  initialName: string;
  initialTree: SkeletonNode[];
  initialCover: boolean;
  isSaving: boolean;
  renderLine: (line: string) => React.ReactNode;
  onSave: (name: string, content: string) => void;
  onError: (message: string) => void;
}) {
  const [name, setName] = React.useState(initialName);
  const [tree, setTree] = React.useState(initialTree);
  const [withCover, setWithCover] = React.useState(initialCover);
  // Hộp thoại nhập văn bản có sẵn: null là đang đóng.
  const [pasted, setPasted] = React.useState<string | null>(null);
  const [isReading, setIsReading] = React.useState(false);
  const [selected, setSelected] = React.useState<string | null>(null);
  // Khối đang được kéo (để chỉ hiện những chỗ thả hợp lệ); null khi không kéo.
  const [dragNode, setDragNode] = React.useState<SkeletonNode | null>(null);
  const dragging = dragNode !== null;
  const [over, setOver] = React.useState<string | null>(null);
  const drag = React.useRef<Drag | null>(null);
  const content = React.useMemo(() => buildSkeleton(name, tree, withCover), [name, tree, withCover]);
  const { cover, body } = splitCover(content);
  // Không có bìa thì quốc hiệu và tên in ngay đầu trang, phần xem trước tự vẽ hai thứ đó.
  const bodyLines = body.split("\n").filter((l) => !/^(CỘNG HÒA XÃ HỘI|Độc lập - Tự do)/.test(l));

  // shortcut: chỉ cảnh báo khi tải lại hoặc đóng tab; rời trang qua menu vẫn mất phần chưa lưu, cần tự lưu nếu khung dài.
  const dirty = tree !== initialTree || name !== initialName || withCover !== initialCover;
  React.useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const startDrag = (payload: Drag, e: React.DragEvent) => {
    drag.current = payload;
    e.dataTransfer.setData("text/plain", ""); // Firefox chỉ cho kéo khi có dữ liệu.
    const node = "id" in payload ? findNode(tree, payload.id)?.node : payload.block.make(tree)[0];
    // Đổi giao diện ngay trong dragstart khiến Chrome hủy lượt kéo.
    setTimeout(() => setDragNode(node ?? null), 0);
  };
  const endDrag = () => {
    drag.current = null;
    setDragNode(null);
    setOver(null);
  };

  const insertAll = (base: SkeletonNode[], nodes: SkeletonNode[], parentId: string | null, index: number) =>
    nodes.reduce((acc, node, i) => insertNode(acc, node, parentId, index + i), base);

  const drop = (parentId: string | null, index: number) => {
    const d = drag.current;
    if (d) setTree("id" in d ? moveNode(tree, d.id, parentId, index) : insertAll(tree, d.block.make(tree), parentId, index));
    endDrag();
  };

  /** Bấm vào khối (không cần kéo): thêm vào chỗ đang chọn, không được thì vào Phần cuối. */
  const addByClick = (block: PaletteBlock) => {
    const nodes = block.make(tree);
    if (nodes.length === 0) return onError("Ô này đã có trong hợp đồng.");
    let base = tree;
    if ((nodes[0].kind === "item" || nodes[0].kind === "field") && base.length === 0) base = [newNode("article")];
    const candidates: (string | null)[] = [];
    for (let at = selected ? findNode(base, selected) : null; at; at = at.parent ? findNode(base, at.parent.id) : null) {
      candidates.push(at.node.id);
    }
    const last = base[base.length - 1];
    candidates.push(last?.children.filter((c) => c.kind === "article").at(-1)?.id ?? null, last?.id ?? null, null);
    for (const parentId of candidates) {
      const target = parentId === null ? null : findNode(base, parentId);
      if (!canContain(target?.node ?? null, nodes[0], target?.depth ?? 0)) continue;
      const size = target ? target.node.children.length : base.length;
      setTree(insertAll(base, nodes, parentId, size));
      setSelected(nodes[0].kind === "field" ? parentId : nodes[0].id);
      return;
    }
  };

  const remove = (node: SkeletonNode) => {
    if (node.children.length > 0 && !window.confirm(`Xóa ${KIND_LABEL[node.kind].toLowerCase()} này cùng mọi nội dung bên trong?`)) return;
    setTree(removeNode(tree, node.id));
    setSelected(null);
  };

  const save = () => {
    if (!name.trim()) return onError("Nhập tên hợp đồng trước khi lưu.");
    if (allNodes(tree).some((n) => !n.text.trim())) return onError("Còn khối chưa có tên hoặc nội dung.");
    const fields = skeletonFields(tree);
    if (fields.length === 0) return onError("Thêm ít nhất một ô cần điền.");
    // Máy chủ lưu danh sách mã ô trong tối đa 4000 ký tự.
    if (JSON.stringify(fields.map((f) => f.key)).length > 4000) return onError("Quá nhiều ô cần điền, hãy bớt ô.");
    onSave(name.trim(), content);
  };

  const importText = () => {
    const doc = parseDocument(pasted ?? "");
    if (doc.tree.length === 0) return onError("Không nhận ra nội dung nào để tạo khung.");
    if (tree.length > 0 && !window.confirm("Thay toàn bộ khung hiện tại bằng văn bản vừa nhập?")) return;
    setTree(doc.tree);
    if (doc.name) setName(doc.name);
    // Hợp đồng chép từ ngoài thường mở đầu bằng tên và căn cứ, không có trang bìa.
    setWithCover(false);
    setSelected(null);
    setPasted(null);
    if (doc.skippedSignature) onError("Đã bỏ khối chữ ký cuối văn bản vì hệ thống tự in khối chữ ký.");
  };

  const readFile = async (file: File | undefined) => {
    if (!file) return;
    setIsReading(true);
    try {
      setPasted(await readContractFile(file));
    } catch (err) {
      onError(err instanceof Error ? err.message : "Không đọc được file.");
    } finally {
      setIsReading(false);
    }
  };

  /** Bọc đoạn đang chọn trong ô soạn bằng dấu đậm hoặc nghiêng, rồi chọn lại đoạn đó. */
  const format = (node: SkeletonNode, area: HTMLTextAreaElement | null | undefined, mark: "**" | "*") => {
    if (!area) return;
    const next = toggleMark(node.text, area.selectionStart, area.selectionEnd, mark);
    setTree(patchNode(tree, node.id, next.text));
    requestAnimationFrame(() => {
      area.focus();
      area.setSelectionRange(next.start, next.end);
    });
  };

  const dropZone = (parent: SkeletonNode | null, index: number, depth: number) => {
    const zone = `${parent?.id ?? "root"}:${index}`;
    if (!dragNode || !canContain(parent, dragNode, depth)) return null;
    return (
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(zone);
        }}
        onDragLeave={() => setOver((z) => (z === zone ? null : z))}
        onDrop={(e) => {
          e.preventDefault();
          drop(parent?.id ?? null, index);
        }}
        className={`h-6 rounded-sm border border-dashed text-center text-[11px] leading-6 ${
          over === zone ? "border-primary bg-selected text-primary font-semibold" : "border-line-strong text-muted"
        }`}
      >
        Thả vào đây
      </div>
    );
  };

  const renderList = (parent: SkeletonNode | null, nodes: SkeletonNode[], depth: number) => (
    <div className="flex flex-col gap-1.5">
      {nodes.map((node, i) => {
        const own = node.kind === "item" || node.kind === "field" ? (parent?.kind === "item" ? 2 : 1) : depth;
        const label = node.kind === "item" && own === 2 ? "Mục con" : KIND_LABEL[node.kind];
        return (
          <React.Fragment key={node.id}>
            {dropZone(parent, i, depth)}
            <div
              data-node={node.kind}
              onFocus={(e) => {
                e.stopPropagation();
                setSelected(node.id);
              }}
              onClick={(e) => {
                e.stopPropagation();
                setSelected(node.id);
              }}
              className={`rounded-md border p-2 flex flex-col gap-1.5 ${
                selected === node.id ? "border-primary bg-selected/50" : "border-line bg-surface"
              }`}
            >
              <div className="flex items-start gap-1.5">
                <span
                  draggable
                  onDragStart={(e) => {
                    const card = e.currentTarget.closest("[data-node]");
                    if (card) e.dataTransfer.setDragImage(card, 12, 12);
                    startDrag({ id: node.id }, e);
                  }}
                  onDragEnd={endDrag}
                  title="Kéo để chuyển chỗ"
                  className="mt-1.5 cursor-grab text-muted hover:text-fg"
                >
                  <GripVertical className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="mt-1.5 w-14 shrink-0 text-[11px] font-bold text-primary">{label}</span>
                {node.kind === "item" || node.kind === "text" ? (
                  <textarea
                    rows={2}
                    value={node.text}
                    aria-label={label}
                    placeholder={PLACEHOLDER[node.kind]}
                    onChange={(e) => setTree(patchNode(tree, node.id, e.target.value))}
                    onKeyDown={(e) => {
                      const key = e.key.toLowerCase();
                      if ((e.ctrlKey || e.metaKey) && (key === "b" || key === "i")) {
                        e.preventDefault();
                        format(node, e.currentTarget, key === "b" ? "**" : "*");
                      }
                    }}
                    className="flex-1 min-w-0 rounded-sm border border-line bg-page p-1.5 text-xs text-fg focus:outline-none focus:border-primary"
                  />
                ) : (
                  <input
                    value={node.text}
                    aria-label={label}
                    placeholder={PLACEHOLDER[node.kind]}
                    onChange={(e) => setTree(patchNode(tree, node.id, e.target.value))}
                    className={`flex-1 min-w-0 h-8 rounded-sm border border-line bg-page px-2 text-xs text-fg focus:outline-none focus:border-primary ${
                      node.kind === "field" ? "" : "font-bold"
                    }`}
                  />
                )}
                <div className="flex items-center shrink-0 mt-1">
                  <button type="button" disabled={i === 0} onClick={() => setTree(shiftNode(tree, node.id, -1))} aria-label={`Đưa ${label} lên`} className="p-1 text-muted hover:text-fg disabled:opacity-30 cursor-pointer">
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" disabled={i === nodes.length - 1} onClick={() => setTree(shiftNode(tree, node.id, 1))} aria-label={`Đưa ${label} xuống`} className="p-1 text-muted hover:text-fg disabled:opacity-30 cursor-pointer">
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => remove(node)} aria-label={`Xóa ${label}`} className="p-1 text-muted hover:text-danger cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              {selected === node.id && (
                <div className="flex flex-wrap items-center gap-1 pl-5" role="toolbar" aria-label={`Định dạng ${label}`}>
                  {ALIGN_BUTTONS.map(({ align, label: title, Icon }) => (
                    <button
                      key={align}
                      type="button"
                      title={title}
                      aria-label={title}
                      aria-pressed={node.align === align}
                      onClick={() => setTree(toggleAlign(tree, node.id, align))}
                      className={toolClass(node.align === align)}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  ))}
                  {(node.kind === "item" || node.kind === "text") &&
                    (
                      [
                        { mark: "**", title: "In đậm (Ctrl+B)", Icon: Bold },
                        { mark: "*", title: "In nghiêng (Ctrl+I)", Icon: Italic },
                      ] as const
                    ).map(({ mark, title, Icon }) => (
                      <button
                        key={mark}
                        type="button"
                        title={title}
                        aria-label={title}
                        // Giữ đoạn đang bôi đen trong ô soạn khi bấm nút.
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={(e) => format(node, e.currentTarget.closest("[data-node]")?.querySelector("textarea"), mark)}
                        className={`${toolClass(false)} ${mark === "**" ? "ml-2" : ""}`}
                      >
                        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    ))}
                </div>
              )}
              {(node.kind === "part" || node.kind === "article" || (node.kind === "item" && own < 2)) && (
                <div className={node.children.length > 0 || dragging ? "pl-5" : "hidden"}>{renderList(node, node.children, own)}</div>
              )}
            </div>
          </React.Fragment>
        );
      })}
      {dropZone(parent, nodes.length, depth)}
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <Card title="Kho khối" className="lg:col-span-2 lg:sticky lg:top-20">
        <p className="text-[11px] text-muted mb-2">Kéo vào hợp đồng, hoặc bấm để thêm vào chỗ đang chọn.</p>
        {(["Cấu trúc", "Thông tin các bên", "Ô cần điền"] as const).map((group) => (
          <div key={group} className="flex flex-col gap-1.5 mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wide text-muted">{group}</span>
            {PALETTE.filter((b) => b.group === group).map((block) => (
              <button
                key={block.id}
                type="button"
                draggable
                onDragStart={(e) => startDrag({ block }, e)}
                onDragEnd={endDrag}
                onClick={() => addByClick(block)}
                className="flex items-center gap-1.5 rounded-sm border border-primary/25 bg-surface hover:bg-selected px-2 py-1.5 text-left text-xs font-medium text-primary cursor-grab"
              >
                <Plus className="w-3 h-3 shrink-0" aria-hidden="true" />
                {block.label}
              </button>
            ))}
          </div>
        ))}
      </Card>

      <Card title="Khung hợp đồng của bạn" className="lg:col-span-6">
        <div className="flex flex-col gap-3">
          <Input label="Tên hợp đồng" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ví dụ: Hợp đồng thuê máy xúc" />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs text-fg cursor-pointer">
              <input type="checkbox" checked={withCover} onChange={(e) => setWithCover(e.target.checked)} />
              Có trang bìa
            </label>
            <Button type="button" variant="secondary" size="sm" leftIcon={<ClipboardPaste className="w-3.5 h-3.5" aria-hidden="true" />} onClick={() => setPasted("")}>
              Dán văn bản hoặc tải file
            </Button>
          </div>
          {tree.length === 0 && !dragging && (
            <p className="rounded-md border border-dashed border-line-strong p-6 text-center text-xs text-muted">
              Hợp đồng đang trống. Kéo khối <strong>Phần</strong>, <strong>Điều</strong> hoặc <strong>Đoạn văn</strong> vào đây, hay nhập văn bản có sẵn.
            </p>
          )}
          {renderList(null, tree, 0)}
          <p className="text-[11px] text-muted">Ô điền giữa câu: gõ [tên ô] trong khoản hoặc đoạn. Khối chữ ký hai bên luôn ở cuối.</p>
          <div className="flex justify-end border-t border-line pt-2">
            <Button type="button" variant="primary" isLoading={isSaving} onClick={save} leftIcon={<Save className="w-4 h-4" aria-hidden="true" />}>
              Lưu thành khung của tôi
            </Button>
          </div>
        </div>
      </Card>

      <Card title="Xem trước" className="lg:col-span-4 lg:sticky lg:top-20">
        <div className="max-h-[680px] overflow-y-auto rounded-md border-2 border-line-strong bg-white p-5 text-slate-900 flex flex-col gap-1">
          <p className="text-center font-bold text-[12px]">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
          <p className="text-center font-semibold text-[11.5px] underline underline-offset-4">Độc lập - Tự do - Hạnh phúc</p>
          {cover ? (
            <>
              <ContractCover lines={cover} renderLine={renderLine} />
              <hr className="border-dashed border-neutral-300 mb-2" />
            </>
          ) : (
            <p className="my-3 text-center text-[14px] font-bold uppercase">{name || "Hợp đồng"}</p>
          )}
          {bodyLines.map((line, i) =>
            line.trim() ? (
              <ContractLine key={i} line={line} renderText={renderLine} />
            ) : (
              <div key={i} className="h-1.5" />
            ),
          )}
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-neutral-200 pt-4 text-center text-[10px] font-bold">
            <p>ĐẠI DIỆN BÊN A</p>
            <p>ĐẠI DIỆN BÊN B</p>
          </div>
        </div>
      </Card>

      <Dialog
        open={pasted !== null}
        onClose={() => setPasted(null)}
        title="Nhập hợp đồng có sẵn"
        description="Dán nội dung hoặc chọn file Word (.docx), PDF. Hệ thống nhận ra Phần, Điều, khoản và đổi chỗ chấm thành ô cần điền; bạn xem lại rồi mới lưu."
        size="xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPasted(null)}>Hủy</Button>
            <Button variant="primary" disabled={!pasted?.trim() || isReading} onClick={importText}>Tạo khung</Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <input
            type="file"
            accept=".docx,.pdf,.txt"
            aria-label="Chọn file hợp đồng"
            disabled={isReading}
            onChange={(e) => {
              void readFile(e.target.files?.[0]);
              e.target.value = "";
            }}
            className="text-xs text-fg"
          />
          {isReading && <p className="text-xs text-muted" role="status">Đang đọc file…</p>}
          <textarea
            rows={14}
            value={pasted ?? ""}
            onChange={(e) => setPasted(e.target.value)}
            aria-label="Nội dung hợp đồng"
            placeholder="Dán nội dung hợp đồng vào đây…"
            className="w-full rounded-md border border-line-strong bg-surface p-3 text-xs leading-relaxed text-fg focus:outline-none focus:border-primary"
          />
        </div>
      </Dialog>
    </div>
  );
}
