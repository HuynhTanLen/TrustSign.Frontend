/**
 * Căn lề, chữ đậm, chữ nghiêng của khung tự dựng.
 * Người soạn gõ **đậm** và *nghiêng*; trong nội dung hợp đồng chúng đổi thành ký tự đánh dấu riêng (vùng dùng riêng
 * của Unicode) để dấu "*" có trong giá trị người điền không bị hiểu nhầm. Backend đọc cùng các ký tự này khi dựng PDF.
 */
export type Align = "left" | "center" | "right" | "justify";

const BOLD = "";
const ITALIC = "";
const ALIGN = "";
const ALIGN_CODE: Record<Align, string> = { left: "L", center: "C", right: "R", justify: "J" };

export const ALIGNS = Object.keys(ALIGN_CODE) as Align[];

export const stripMarks = (text: string) => text.replace(/[-]/g, "");

export const alignPrefix = (align: Align | undefined) => (align ? ALIGN + ALIGN_CODE[align] : "");

// Thứ tự: đậm nghiêng, đậm, nghiêng (bên trong nghiêng được có đoạn đậm). Dấu mở, đóng phải sát chữ.
const MARKDOWN = /\*\*\*(?=\S)(.*?\S)\*\*\*|\*\*(?=\S)(.*?\S)\*\*|\*(?=[^\s*])((?:\*\*.*?\*\*|[^*])*?(?:\*\*.*?\*\*|[^\s*]))\*(?!\*)/g;

export const toMarks = (line: string): string =>
  line.replace(MARKDOWN, (_, both?: string, bold?: string, italic?: string) => {
    if (both !== undefined) return BOLD + ITALIC + toMarks(both) + ITALIC + BOLD;
    if (bold !== undefined) return BOLD + toMarks(bold) + BOLD;
    return ITALIC + toMarks(italic!) + ITALIC;
  });

export interface TextRun {
  text: string;
  bold: boolean;
  italic: boolean;
}

/** Tách một dòng nội dung thành căn lề và các đoạn chữ cùng kiểu. */
export function lineFormat(line: string): { align?: Align; runs: TextRun[] } {
  const align = line.startsWith(ALIGN) ? ALIGNS.find((a) => ALIGN_CODE[a] === line[1]) : undefined;
  let bold = false;
  let italic = false;
  const runs: TextRun[] = [];
  for (const piece of (line.startsWith(ALIGN) ? line.slice(2) : line).split(/([])/)) {
    if (piece === BOLD) bold = !bold;
    else if (piece === ITALIC) italic = !italic;
    else if (piece) runs.push({ text: piece, bold, italic });
  }
  return { ...(align ? { align } : {}), runs };
}

const stars = (text: string, atEnd: boolean) => text.match(atEnd ? /\**$/ : /^\**/)![0].length;
// Hai bên cùng có từ hai dấu sao là đang đậm; số dấu lẻ là đang nghiêng.
const marked = (mark: string, left: number, right: number) =>
  mark === "**" ? left >= 2 && right >= 2 : left % 2 === 1 && right % 2 === 1;

/** Bấm B hoặc I: bọc đoạn đang chọn (không chọn gì thì cả khối), đã bọc rồi thì bỏ. Mỗi dòng bọc riêng. */
export function toggleMark(text: string, start: number, end: number, mark: "**" | "*"): { text: string; start: number; end: number } {
  if (start === end) [start, end] = [0, text.length];
  while (start < end && /\s/.test(text[start])) start++;
  while (end > start && /\s/.test(text[end - 1])) end--;
  if (start === end) return { text, start, end };
  const size = mark.length;
  const selected = text.slice(start, end);

  if (marked(mark, stars(text.slice(0, start), true), stars(text.slice(end), false))) {
    return { text: text.slice(0, start - size) + selected + text.slice(end + size), start: start - size, end: end - size };
  }
  const lines = selected.split("\n");
  const wrapped = (l: string) => marked(mark, stars(l.trim(), false), stars(l.trim(), true));
  const remove = lines.filter((l) => l.trim()).every(wrapped);
  const next = lines
    .map((l) =>
      l.replace(/^(\s*)(.*?\S)(\s*)$/, (_, head: string, body: string, tail: string) =>
        head + (remove ? body.slice(size, -size) : wrapped(body) ? body : mark + body + mark) + tail,
      ),
    )
    .join("\n");
  return { text: text.slice(0, start) + next + text.slice(end), start, end: start + next.length };
}
