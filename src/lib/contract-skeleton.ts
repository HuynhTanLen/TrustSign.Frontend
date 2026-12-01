/**
 * Khung hợp đồng người dùng tự dựng: Phần, Điều, Khoản, Đoạn văn, Ô cần điền.
 * Lưu thành văn bản thường (cùng các loại dòng mà bản xem trước và PDF đã hiểu); dòng đầu "[KHUNG] {…}" giữ nguyên
 * cây để mở lại sửa tiếp, PDF bỏ qua dòng này.
 */
import { VARIABLE_LABELS, type TemplateFieldItem } from "@/lib/contract-format";
import { alignPrefix, ALIGNS, stripMarks, toMarks, type Align } from "@/lib/contract-style";

export type NodeKind = "part" | "article" | "item" | "text" | "field";

export interface SkeletonNode {
  id: string;
  kind: NodeKind;
  /** Tên phần, tên điều, nội dung khoản hoặc đoạn văn, hoặc nhãn của ô cần điền */
  text: string;
  /** Mã biến, chỉ có ở ô cần điền */
  key?: string;
  /** Căn lề của dòng; không đặt thì theo kiểu mặc định */
  align?: Align;
  children: SkeletonNode[];
}

const MARKER = "[KHUNG]";
const KINDS: NodeKind[] = ["part", "article", "item", "text", "field"];

export const isSkeleton = (content: string) => content.startsWith(MARKER);

let lastId = 0;
export const newNode = (kind: NodeKind, text = "", key?: string, children: SkeletonNode[] = []): SkeletonNode => ({
  id: `n${++lastId}`,
  kind,
  text,
  ...(key ? { key } : {}),
  children,
});

/** Khối `child` đặt được vào trong `parent` không (parent null là gốc của hợp đồng). Mục con là khoản nằm trong khoản. */
export function canContain(parent: SkeletonNode | null, child: SkeletonNode, parentDepth: number): boolean {
  if (!parent) return child.kind === "part" || child.kind === "article" || child.kind === "text";
  if (parent.kind === "part") return child.kind !== "part";
  const row = child.kind === "item" || child.kind === "field";
  if (parent.kind === "article") return row || child.kind === "text";
  // Chỉ khoản (không phải ô, không phải mục con) mới có mục con.
  return parent.kind === "item" && parentDepth < 2 && row && child.children.length === 0;
}

/** Tìm khối cùng cha và độ sâu: khoản nằm trực tiếp trong Phần hoặc Điều có depth 1, mục con depth 2. */
export function findNode(
  tree: SkeletonNode[],
  id: string,
  parent: SkeletonNode | null = null,
  depth = 0,
): { node: SkeletonNode; parent: SkeletonNode | null; depth: number } | null {
  for (const node of tree) {
    const own = node.kind === "item" || node.kind === "field" ? (parent?.kind === "item" ? 2 : 1) : depth;
    if (node.id === id) return { node, parent, depth: own };
    const found = findNode(node.children, id, node, own);
    if (found) return found;
  }
  return null;
}

function update(tree: SkeletonNode[], parentId: string, change: (list: SkeletonNode[]) => SkeletonNode[]): SkeletonNode[] {
  return tree.map((node) =>
    node.id === parentId
      ? { ...node, children: change(node.children) }
      : { ...node, children: update(node.children, parentId, change) },
  );
}

/** Chèn khối vào vị trí `index` của `parentId`; không hợp lệ thì trả lại cây cũ. */
export function insertNode(tree: SkeletonNode[], node: SkeletonNode, parentId: string | null, index: number): SkeletonNode[] {
  const target = parentId === null ? null : findNode(tree, parentId);
  if (parentId !== null && !target) return tree;
  if (!canContain(target?.node ?? null, node, target?.depth ?? 0)) return tree;
  const insert = (list: SkeletonNode[]) => [...list.slice(0, index), node, ...list.slice(index)];
  return parentId === null ? insert(tree) : update(tree, parentId, insert);
}

export const removeNode = (tree: SkeletonNode[], id: string): SkeletonNode[] =>
  tree.filter((n) => n.id !== id).map((n) => ({ ...n, children: removeNode(n.children, id) }));

export const patchNode = (tree: SkeletonNode[], id: string, text: string): SkeletonNode[] =>
  tree.map((n) => (n.id === id ? { ...n, text } : { ...n, children: patchNode(n.children, id, text) }));

/** Đặt căn lề; bấm lại đúng kiểu đang chọn thì bỏ. */
export const toggleAlign = (tree: SkeletonNode[], id: string, align: Align): SkeletonNode[] =>
  tree.map((n) =>
    n.id === id
      ? { ...n, align: n.align === align ? undefined : align }
      : { ...n, children: toggleAlign(n.children, id, align) },
  );

/** Chuyển khối đang có sang chỗ khác, kéo theo mọi thứ bên trong. `index` tính theo danh sách trước khi chuyển. */
export function moveNode(tree: SkeletonNode[], id: string, parentId: string | null, index: number): SkeletonNode[] {
  const found = findNode(tree, id);
  // Không thả một khối vào chính nó hoặc vào con của nó.
  if (!found || (parentId !== null && (parentId === id || findNode(found.node.children, parentId)))) return tree;
  const siblings = parentId === null ? tree : (findNode(tree, parentId)?.node.children ?? []);
  const from = siblings.findIndex((n) => n.id === id);
  const without = removeNode(tree, id);
  const next = insertNode(without, found.node, parentId, from >= 0 && from < index ? index - 1 : index);
  return next === without ? tree : next;
}

/** Đổi chỗ với khối liền trước (-1) hoặc liền sau (+1), dùng cho nút mũi tên. */
export function shiftNode(tree: SkeletonNode[], id: string, dir: -1 | 1): SkeletonNode[] {
  const found = findNode(tree, id);
  if (!found) return tree;
  const siblings = found.parent ? found.parent.children : tree;
  const index = siblings.findIndex((n) => n.id === id);
  const target = index + dir;
  if (target < 0 || target >= siblings.length) return tree;
  return moveNode(tree, id, found.parent?.id ?? null, dir === 1 ? target + 1 : target);
}

export const allNodes = (tree: SkeletonNode[]): SkeletonNode[] => tree.flatMap((n) => [n, ...allNodes(n.children)]);

/** Mã biến cho ô người dùng tự đặt tên: số thứ tự, để mã không vô tình bị nhận là ô tiền hay ô ngày. */
export function nextCustomKey(tree: SkeletonNode[]): string {
  const used = allNodes(tree).map((n) => Number(n.key?.match(/^o_(\d+)$/)?.[1] ?? 0));
  return `o_${Math.max(0, ...used) + 1}`;
}

// ---- Ô cần điền ----

// Ngoặc nhọn đánh dấu biến, dấu ":" tách nhãn với ô, nên không được nằm trong chữ người dùng gõ.
const plain = (text: string) => stripMarks(text).replace(/[{}]/g, "");
const oneLine = (text: string) => plain(text).replace(/\s+/g, " ").trim();
// Tên ô hiện trên form nên bỏ dấu định dạng.
const cleanLabel = (text: string) => oneLine(text.replace(/\*/g, "").replace(/:/g, " -")) || "Thông tin";

/** Ô điền giữa câu viết là [tên ô]. */
const INLINE = /\[([^[\]\n]{1,80})\]/g;

/** Mã của ô giữa câu suy từ tên ô, để cùng tên là cùng một ô và mã không đổi khi thêm bớt đoạn khác. */
function inlineKey(label: string, tree: SkeletonNode[]): string {
  const same = cleanLabel(label).toLowerCase();
  const field = allNodes(tree).find((n) => n.kind === "field" && cleanLabel(n.text).toLowerCase() === same);
  const common = COMMON_FIELDS.find((f) => f.label.toLowerCase() === same);
  if (field?.key) return field.key;
  if (common) return common.key;
  let hash = 2166136261;
  for (const char of same) hash = Math.imul(hash ^ char.codePointAt(0)!, 16777619) >>> 0;
  return `c_${hash}`;
}

const sectionOf = (key: string) => (key.includes("ben_a") ? "partyA" : key.includes("ben_b") ? "partyB" : "transaction");

/** Mọi ô cần điền theo thứ tự xuất hiện, gồm cả ô viết giữa câu; mỗi mã một lần. */
export function skeletonFields(tree: SkeletonNode[]): TemplateFieldItem[] {
  const found = new Map<string, TemplateFieldItem>();
  const add = (key: string, label: string) => {
    if (!found.has(key)) found.set(key, { key, label: cleanLabel(label), section: sectionOf(key) });
  };
  for (const node of allNodes(tree)) {
    if (node.kind === "field" && node.key) add(node.key, node.text);
    if (node.kind === "item" || node.kind === "text") {
      for (const match of node.text.matchAll(INLINE)) add(inlineKey(match[1], tree), match[1]);
    }
  }
  return [...found.values()];
}

/** Bỏ các ô theo mã: ô riêng thì xóa khối, ô giữa câu thành chỗ chấm để điền tay. */
export function dropFields(tree: SkeletonNode[], keys: string[]): SkeletonNode[] {
  const walk = (nodes: SkeletonNode[]): SkeletonNode[] =>
    nodes
      .filter((n) => !(n.kind === "field" && n.key && keys.includes(n.key)))
      .map((n) => ({
        ...n,
        text:
          n.kind === "item" || n.kind === "text"
            ? n.text.replace(INLINE, (all, label: string) => (keys.includes(inlineKey(label, tree)) ? "......" : all))
            : n.text,
        children: walk(n.children),
      }));
  return walk(tree);
}

// ---- Lưu và đọc lại ----

type Stored = { kind: NodeKind; text: string; key?: string; align?: Align; children: Stored[] };

const store = (nodes: SkeletonNode[]): Stored[] =>
  nodes.map((n) => ({
    kind: n.kind,
    text: plain(n.text),
    ...(n.key ? { key: n.key } : {}),
    ...(n.align ? { align: n.align } : {}),
    children: store(n.children),
  }));

const revive = (raw: unknown): SkeletonNode[] =>
  (Array.isArray(raw) ? (raw as Partial<Stored>[]) : [])
    .filter((n) => KINDS.includes(n?.kind as NodeKind) && typeof n.text === "string")
    .map((n) => ({
      ...newNode(n.kind!, n.text, typeof n.key === "string" ? n.key : undefined, revive(n.children)),
      ...(ALIGNS.includes(n.align!) ? { align: n.align } : {}),
    }));

export function buildSkeleton(name: string, tree: SkeletonNode[], cover = true): string {
  const title = (oneLine(name) || "Hợp đồng").toUpperCase();
  const fields = skeletonFields(tree);
  for (const f of fields) VARIABLE_LABELS[f.key] = f.label;
  const has = (key: string) => fields.some((f) => f.key === key);
  const filled = (text: string) => toMarks(oneLine(text).replace(INLINE, (_, label: string) => `{{${inlineKey(label, tree)}}}`));

  const lines = [
    `${MARKER} ${JSON.stringify({ cover, tree: store(tree) })}`,
    "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",
    "Độc lập - Tự do - Hạnh phúc",
    "",
  ];
  if (cover) {
    lines.push("[BÌA]");
    if (has("dia_diem_giao_ket")) lines.push("[NGÀY] {{dia_diem_giao_ket}}");
    lines.push(title, "[SỐ]");
    if (has("ten_ben_a") && has("ten_ben_b")) lines.push("GIỮA", "{{ten_ben_a}}", "VÀ", "{{ten_ben_b}}");
    lines.push("[HẾT BÌA]");
  }

  let part = 0;
  let article = 0;
  const write = (nodes: SkeletonNode[], prefix: string) => {
    let row = 0;
    for (const node of nodes) {
      const align = alignPrefix(node.align);
      if (node.kind === "part") {
        lines.push("", `${align}PHẦN ${++part}. ${oneLine(node.text).toUpperCase()}`);
        write(node.children, String(part));
      } else if (node.kind === "article") {
        lines.push(`${align}ĐIỀU ${++article}. ${oneLine(node.text).toUpperCase()}`);
        write(node.children, String(article));
      } else if (node.kind === "text") {
        lines.push(...node.text.split("\n").map(filled).filter(Boolean).map((line) => align + line));
      } else {
        const text = node.kind === "field" ? `${cleanLabel(node.text)}: {{${node.key}}}` : filled(node.text) || "...";
        const number = `${prefix}.${++row}`;
        lines.push(`${align}${number}. ${text}`);
        write(node.children, number);
      }
    }
  };
  write(tree, "");

  return lines.join("\n");
}

const header = (content: string): { cover?: boolean; tree?: unknown } | null => {
  const first = content.split("\n", 1)[0].slice(MARKER.length).trim();
  if (!first) return null;
  try {
    return JSON.parse(first) as { cover?: boolean; tree?: unknown };
  } catch {
    return null;
  }
};

export const skeletonCover = (content: string) => header(content)?.cover ?? true;

export function parseSkeleton(content: string): SkeletonNode[] {
  const stored = header(content);
  return stored ? revive(stored.tree) : parseLines(content);
}

/** Khung lưu bởi bản đầu (chưa ghi cây ở dòng đầu): đọc lại từ các dòng đã đánh số. */
function parseLines(content: string): SkeletonNode[] {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const tree: SkeletonNode[] = [];
  let part: SkeletonNode | null = null;
  let article: SkeletonNode | null = null;
  let item: SkeletonNode | null = null;

  for (const line of lines.slice(lines.indexOf("[HẾT BÌA]") + 1)) {
    const partLine = line.match(/^PHẦN \d+\. ?(.*)$/);
    const articleLine = line.match(/^ĐIỀU \d+\. ?(.*)$/);
    const row = line.match(/^((?:\d+\.){2,3}) (.*)$/);
    if (partLine) {
      part = newNode("part", partLine[1]);
      article = item = null;
      tree.push(part);
    } else if (articleLine && part) {
      article = newNode("article", articleLine[1]);
      item = null;
      part.children.push(article);
    } else if (row && part) {
      const field = row[2].match(/^(.*): \{\{([a-zA-Z0-9_]+)\}\}$/);
      const node = field ? newNode("field", field[1], field[2]) : newNode("item", row[2]);
      if (row[1].split(".").length > 3 && item) item.children.push(node);
      else {
        (article ?? part).children.push(node);
        item = node.kind === "item" ? node : null;
      }
    }
  }
  return tree;
}

// ---- Khối dựng sẵn ----

const field = (key: string, label: string) => newNode("field", label, key);

/** Nhóm thông tin của một bên; ô đã có trong hợp đồng thì bỏ qua. */
export function partyFields(side: "a" | "b", tree: SkeletonNode[]): SkeletonNode[] {
  const name = side === "a" ? "Bên A" : "Bên B";
  const used = new Set(allNodes(tree).map((n) => n.key));
  return [
    [`ten_ben_${side}`, `Tên doanh nghiệp ${name}`],
    [`mst_ben_${side}`, `Mã số thuế ${name}`],
    [`dia_chi_ben_${side}`, `Địa chỉ ${name}`],
    [`dai_dien_ben_${side}`, `Người đại diện ${name}`],
    [`chuc_vu_ben_${side}`, `Chức vụ người đại diện ${name}`],
  ]
    .filter(([key]) => !used.has(key))
    .map(([key, label]) => field(key, label));
}

/** Các ô hay dùng: mã cố định để form soạn nhận đúng kiểu nhập (tiền, ngày, thời hạn). */
export const COMMON_FIELDS: { key: string; label: string }[] = [
  { key: "gia_tri_hop_dong", label: "Giá trị hợp đồng (VNĐ)" },
  { key: "ngay_hieu_luc", label: "Ngày bắt đầu hiệu lực" },
  { key: "thoi_han_hop_dong", label: "Thời hạn thực hiện" },
  { key: "ten_cong_trinh", label: "Tên công trình" },
  { key: "dia_diem_giao_ket", label: "Địa danh ký hợp đồng (ghi trên bìa)" },
];

/** Khung bốn phần dựng sẵn để sửa tiếp. */
export function fourPartSkeleton(): SkeletonNode[] {
  const a = partyFields("a", []);
  const b = partyFields("b", []);
  return [
    newNode("part", "Thông tin giao dịch", undefined, [...a, ...b]),
    newNode("part", "Các căn cứ giao kết hợp đồng", undefined, [
      newNode("item", "Căn cứ Bộ luật Dân sự số 91/2015/QH13 ngày 24/11/2015."),
      newNode("item", "Căn cứ nhu cầu và khả năng thực tế của các bên."),
    ]),
    newNode("part", "Điều kiện chung của hợp đồng", undefined, [
      newNode("article", "Nội dung công việc", undefined, [newNode("item", "Nội dung công việc theo Điều kiện cụ thể.")]),
    ]),
    newNode("part", "Điều kiện cụ thể của hợp đồng", undefined, [
      newNode("article", "Nội dung công việc", undefined, [field("ten_cong_trinh", "Tên công trình")]),
    ]),
  ];
}
