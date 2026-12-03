/** Đưa một hợp đồng có sẵn (chữ dán vào, file Word hoặc PDF) thành khung để sửa tiếp. */
import { newNode, type SkeletonNode } from "@/lib/contract-skeleton";

export const MAX_IMPORT_BYTES = 5 * 1024 * 1024;

const isUpper = (line: string) => /\p{Lu}/u.test(line) && !/\p{Ll}/u.test(line);

const PART = /^(?:PHẦN|CHƯƠNG)\s+(?:\d+|[IVXLC]+)(?![\p{L}\d])\s*[.:–-]?\s*(.*)$/u;
// Sau số điều phải là dấu ngắt, chữ hoa hoặc hết dòng; "Điều 5 của Luật…" là câu thường.
const ARTICLE = /^(?:Điều|ĐIỀU)\s+\d+(?:\s*[.:)–-]\s*(.*)|\s+(\p{Lu}.*)|\s*)$/u;
const NUMBERED = /^(?:(\d+(?:\.\d+)+)\.?|(\d+)[.)])\s+(.+)$/;
const BLANK = /(?:…|\.{3,}|_{3,})(?:\s*(?:…|\.{2,}|_{2,}|\.(?=\s*[.…])))*/g;

/** Đổi chỗ chấm "……" thành ô điền [tên], tên lấy từ mấy chữ đứng trước. */
function blanksToFields(line: string, used: Map<string, number>): string {
  let from = 0;
  // Ngoặc vuông sẵn có đổi thành ngoặc tròn để không bị hiểu là ô điền.
  const text = line.replace(/\[/g, "(").replace(/\]/g, ")");
  return text.replace(BLANK, (blank, offset: number) => {
    if (/v\.?v$/i.test(text.slice(0, offset))) return blank;
    const before = text.slice(from, offset).split(/[,;(]/).pop() ?? "";
    from = offset + blank.length;
    const words = before.replace(/[:\-–\s]+$/g, "").replace(/^[\s\d.)–-]+/, "").split(/\s+/).filter(Boolean);
    const base = words.slice(-6).join(" ").replace(/[:{}]/g, "").slice(0, 70) || "Chỗ trống";
    const count = (used.get(base.toLowerCase()) ?? 0) + 1;
    used.set(base.toLowerCase(), count);
    return `[${count > 1 ? `${base} ${count}` : base}]`;
  });
}

export function parseDocument(raw: string): { name: string; tree: SkeletonNode[]; skippedSignature: boolean } {
  let lines = raw
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    // Quốc hiệu, tiêu ngữ và đường kẻ trang trí do hệ thống tự in.
    .filter((l) => l && !/^cộng h(?:òa|oà) xã hội|^độc lập\s*[-–]/i.test(l) && !/^[-–—*_=~\s]*(o0o)?[-–—*_=~\s]*$/i.test(l));

  const heading = lines.findIndex((l) => PART.test(l) || ARTICLE.test(l));
  const head = heading < 0 ? lines.length : heading;

  // Khối chữ ký cuối văn bản do hệ thống tự in.
  let end = lines.length;
  for (let i = Math.max(head, lines.length - 20); i < lines.length; i++) {
    if (/^ĐẠI DIỆN\s+(BÊN|CHỦ|NHÀ)/.test(lines[i]) && isUpper(lines[i])) {
      end = i;
      break;
    }
  }
  const skippedSignature = end < lines.length;
  lines = lines.slice(0, end);

  let name = "";
  const titleAt = lines.findIndex((l, i) => i < head && isUpper(l) && /^(HỢP ĐỒNG|THỎA THUẬN|THOẢ THUẬN|BIÊN BẢN|PHỤ LỤC)/.test(l));
  if (titleAt >= 0) {
    let last = titleAt + 1;
    while (last < head && last < lines.length && isUpper(lines[last]) && !/^(BÊN|SỐ|CĂN CỨ)/.test(lines[last])) last++;
    name = lines.slice(titleAt, last).join(" ").slice(0, 200);
    lines.splice(titleAt, last - titleAt);
  }

  const tree: SkeletonNode[] = [];
  const used = new Map<string, number>();
  let part: SkeletonNode | null = null;
  let article: SkeletonNode | null = null;
  let item: SkeletonNode | null = null;
  let previous: SkeletonNode | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Số hợp đồng do hệ thống cấp.
    if (!article && !part && /^số\s*:/i.test(line)) continue;

    const partLine = line.match(PART);
    const articleLine = line.match(ARTICLE);
    const numbered = line.match(NUMBERED);
    const container: SkeletonNode | null = article ?? part;

    if (partLine) {
      let title = partLine[1];
      if (!title && lines[i + 1] && isUpper(lines[i + 1]) && !ARTICLE.test(lines[i + 1])) title = lines[++i];
      part = newNode("part", title || "Nội dung");
      article = item = previous = null;
      tree.push(part);
    } else if (articleLine) {
      article = newNode("article", (articleLine[1] || articleLine[2] || "").trim() || "Nội dung");
      item = previous = null;
      if (part) part.children.push(article);
      else tree.push(article);
    } else if (numbered && container) {
      const node: SkeletonNode = newNode("item", blanksToFields(numbered[3], used));
      if ((numbered[1]?.split(".").length ?? 1) >= 3 && item) item.children.push(node);
      else {
        container.children.push(node);
        item = node;
      }
      previous = node;
    } else if (previous && /^\p{Ll}/u.test(line) && !/^\p{Ll}[).]/u.test(line) && !/[.:;]$/.test(previous.text)) {
      // Dòng bị ngắt giữa câu (thường gặp khi chép từ PDF) thì nối vào dòng trước.
      previous.text = `${previous.text} ${blanksToFields(line, used)}`;
    } else {
      const node = newNode("text", blanksToFields(line, used));
      if (container) container.children.push(node);
      else tree.push(node);
      previous = node;
    }
  }

  return { name, tree, skippedSignature };
}

// ---- Đọc chữ từ file ----

/** File .docx là gói zip; chữ nằm trong word/document.xml. */
export async function docxText(buffer: ArrayBuffer): Promise<string> {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  let end = bytes.length - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error("File Word không hợp lệ (chỉ đọc được .docx).");

  let at = view.getUint32(end + 16, true);
  for (let n = view.getUint16(end + 10, true); n > 0; n--) {
    const nameLength = view.getUint16(at + 28, true);
    const name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nameLength));
    if (name === "word/document.xml") {
      const local = view.getUint32(at + 42, true);
      const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
      const data = bytes.slice(start, start + view.getUint32(at + 20, true));
      const xml =
        view.getUint16(at + 10, true) === 0
          ? new TextDecoder().decode(data)
          : await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
      return wordXmlText(xml);
    }
    at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }
  throw new Error("File Word không có nội dung văn bản.");
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function wordXmlText(xml: string): string {
  return xml
    .split("</w:p>")
    .map((paragraph) =>
      [...paragraph.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:(tab|br)\/>/g)]
        .map((m) => (m[2] === "br" ? "\n" : m[2] === "tab" ? " " : m[1]))
        .join(""),
    )
    .join("\n")
    .replace(/&(#x?[0-9a-fA-F]+|\w+);/g, (all, code: string) =>
      code.startsWith("#")
        ? String.fromCodePoint(parseInt(code.slice(code[1] === "x" ? 2 : 1), code[1] === "x" ? 16 : 10))
        : (ENTITIES[code] ?? all),
    );
}

/** Chữ trong PDF, gom theo dòng. PDF chỉ là ảnh quét thì không có chữ để lấy. */
async function pdfText(buffer: ArrayBuffer): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const task = pdfjs.getDocument({ data: new Uint8Array(buffer) });
  try {
    const pdf = await task.promise;
    const lines: string[] = [];
    for (let page = 1; page <= pdf.numPages; page++) {
      let line = "";
      for (const entry of (await (await pdf.getPage(page)).getTextContent()).items) {
        if (!("str" in entry)) continue;
        line += entry.str;
        if (entry.hasEOL) {
          lines.push(line);
          line = "";
        }
      }
      lines.push(line);
    }
    // Dòng chỉ có số trang không thuộc nội dung.
    return lines.filter((l) => !/^\s*\d{1,3}\s*$/.test(l)).join("\n");
  } finally {
    await task.destroy();
  }
}

export async function readContractFile(file: File): Promise<string> {
  if (file.size > MAX_IMPORT_BYTES) throw new Error("File lớn hơn 5 MB.");
  const name = file.name.toLowerCase();
  if (!/\.(docx|pdf|txt)$/.test(name)) {
    throw new Error("Chỉ đọc được file .docx, .pdf hoặc .txt. File .doc cũ hãy mở bằng Word rồi lưu thành .docx.");
  }
  if (name.endsWith(".txt")) return file.text();
  const buffer = await file.arrayBuffer();
  const text = name.endsWith(".pdf") ? await pdfText(buffer) : await docxText(buffer);
  if (!text.trim()) throw new Error("Không lấy được chữ trong file (có thể là ảnh quét).");
  return text;
}
