// Tự kiểm tra khung hợp đồng tự dựng và việc nhập văn bản: node scripts/check-skeleton.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { deflateRawSync } from "node:zlib";
import ts from "typescript";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const url = (source) => {
  const js = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  return `data:text/javascript;base64,${Buffer.from(js).toString("base64")}`;
};
const styleUrl = url(read("src/lib/contract-style.ts"));
const style = await import(styleUrl);
const skeletonUrl = url(
  read("src/lib/contract-skeleton.ts")
    .replace(/^import .*"@\/lib\/contract-format";$/m, "const VARIABLE_LABELS: Record<string, string> = {};")
    .replace('"@/lib/contract-style"', JSON.stringify(styleUrl)),
);
const s = await import(skeletonUrl);
const imp = await import(url(read("src/lib/contract-import.ts").replace('"@/lib/contract-skeleton"', JSON.stringify(skeletonUrl))));

const shape = (tree) => tree.map((n) => ({ kind: n.kind, text: n.text, key: n.key, align: n.align, children: shape(n.children) }));
const roundTrip = (tree, label, cover = true) => {
  const content = s.buildSkeleton("Hợp đồng thử", tree, cover);
  assert.ok(s.isSkeleton(content), `${label}: thiếu dấu khung`);
  assert.equal(s.skeletonCover(content), cover, `${label}: bìa`);
  assert.equal(content.includes("\n[BÌA]\n"), cover, `${label}: bìa trong văn bản`);
  assert.deepEqual(shape(s.parseSkeleton(content)), shape(tree), `${label}: đọc lại bị khác`);
  assert.equal(s.buildSkeleton("Hợp đồng thử", s.parseSkeleton(content), cover), content, `${label}: dựng lại bị khác`);
  // Mọi biến trong văn bản đều có ô tương ứng, và ngược lại.
  const vars = [...new Set([...content.matchAll(/\{\{([a-zA-Z0-9_]+)\}\}/g)].map((m) => m[1]))].sort();
  assert.deepEqual(vars, s.skeletonFields(tree).map((f) => f.key).sort(), `${label}: biến lệch với ô`);
  return content;
};

const four = s.fourPartSkeleton();
const text = roundTrip(four, "khung 4 phần");
for (const line of ["PHẦN 1. THÔNG TIN GIAO DỊCH", "{{ten_ben_b}}", "ĐIỀU 1. NỘI DUNG CÔNG VIỆC", "ĐIỀU 2. NỘI DUNG CÔNG VIỆC", "2.1. Tên công trình: {{ten_cong_trinh}}"]) {
  assert.ok(text.includes(`\n${line}`), `thiếu dòng ${line}`);
}

// Điều đứng riêng, đoạn văn không đánh số, ô điền giữa câu.
let tree = s.insertNode([], s.newNode("text", "Căn cứ nhu cầu của các bên;\nHôm nay, tại [Địa điểm], chúng tôi gồm:"), null, 0);
const article = s.newNode("article", "Giá");
tree = s.insertNode(tree, article, null, 1);
const item = s.newNode("item", "Giá trị là [Giá trị hợp đồng (VNĐ)] đồng, ký tại [Địa điểm].");
tree = s.insertNode(tree, item, article.id, 0);
tree = s.insertNode(tree, s.newNode("item", "Ý nhỏ"), item.id, 0);
tree = s.insertNode(tree, s.newNode("field", "Tiến độ", s.nextCustomKey(tree)), item.id, 1);
const built = roundTrip(tree, "điều đứng riêng", false);
const place = s.skeletonFields(tree)[0].key;
for (const line of [
  "Căn cứ nhu cầu của các bên;",
  `Hôm nay, tại {{${place}}}, chúng tôi gồm:`,
  "ĐIỀU 1. GIÁ",
  `1.1. Giá trị là {{gia_tri_hop_dong}} đồng, ký tại {{${place}}}.`,
  "1.1.1. Ý nhỏ",
  "1.1.2. Tiến độ: {{o_1}}",
]) {
  assert.ok(built.includes(`\n${line}`), `thiếu dòng ${line}`);
}
assert.equal(s.skeletonFields(tree).length, 3, "cùng tên là cùng một ô");
const dropped = s.buildSkeleton("x", s.dropFields(tree, [place, "o_1"]), false);
assert.ok(dropped.includes("tại ......, chúng tôi") && !dropped.includes("{{o_1}}"), "bỏ ô");

// Chỗ thả không hợp lệ giữ nguyên cây.
assert.equal(s.insertNode(tree, s.newNode("item"), null, 0), tree, "khoản không đứng ở gốc");
assert.equal(s.insertNode(tree, s.newNode("part"), article.id, 0), tree);
assert.equal(s.insertNode(tree, s.newNode("text"), item.id, 0), tree);
assert.equal(s.moveNode(tree, article.id, item.id, 0), tree, "không thả vào con của chính nó");

// Kéo điều vào phần thì nội dung đi theo; mũi tên đổi chỗ đúng.
tree = s.insertNode(tree, s.newNode("part", "Phần hai"), null, 2);
tree = s.moveNode(tree, article.id, tree[2].id, 0);
assert.equal(tree[1].children[0].children[0].children.length, 2);
tree = s.shiftNode(tree, tree[1].id, -1);
assert.deepEqual(tree.map((n) => n.kind), ["part", "text"]);
roundTrip(tree, "sau khi kéo");

// Khung lưu bởi bản đầu vẫn mở được.
const legacy = s.parseSkeleton("[KHUNG]\n[BÌA]\nX\n[HẾT BÌA]\nPHẦN 1. A\n1.1. Khoản\nĐIỀU 1. B\n1.1. Ô: {{o_1}}");
assert.deepEqual(legacy[0].children.map((n) => n.kind), ["item", "article"]);

assert.equal(s.partyFields("a", s.fourPartSkeleton()).length, 0, "không thêm trùng ô");

// ---- Nhập văn bản có sẵn ----
const sample = `CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
Độc lập - Tự do - Hạnh phúc
---o0o---
HỢP ĐỒNG NGUYÊN TẮC
KHẢO SÁT VÀ THIẾT KẾ
Số: ....../HĐNT
Căn cứ Bộ luật Dân sự;
BÊN A: ............
Mã số thuế: ______
Điều 1. Nội dung
1.1 Bên B thực hiện công việc tại ……… theo yêu cầu
của Bên A, gồm khảo sát, thiết kế v.v...
1.1.1. Khảo sát địa hình [giai đoạn đầu]
a) Đo vẽ;
Điều 5 của Luật không phải tiêu đề.
ĐIỀU 2: GIÁ HỢP ĐỒNG
1. Mã số thuế: ......
ĐẠI DIỆN BÊN A          ĐẠI DIỆN BÊN B
(Ký tên)`;
const doc = imp.parseDocument(sample);
assert.equal(doc.name, "HỢP ĐỒNG NGUYÊN TẮC KHẢO SÁT VÀ THIẾT KẾ");
assert.ok(doc.skippedSignature);
assert.deepEqual(doc.tree.map((n) => n.kind), ["text", "text", "text", "article", "article"]);
assert.equal(doc.tree[1].text, "BÊN A: [BÊN A]");
assert.equal(doc.tree[2].text, "Mã số thuế: [Mã số thuế]");
const first = doc.tree[3];
assert.equal(first.text, "Nội dung");
assert.equal(first.children[0].text, "Bên B thực hiện công việc tại [thực hiện công việc tại] theo yêu cầu của Bên A, gồm khảo sát, thiết kế v.v...".replace("[thực hiện công việc tại]", "[B thực hiện công việc tại]"));
assert.equal(first.children[0].children[0].text, "Khảo sát địa hình (giai đoạn đầu)");
assert.deepEqual(first.children.slice(1).map((n) => n.text), ["a) Đo vẽ;", "Điều 5 của Luật không phải tiêu đề."]);
assert.equal(doc.tree[4].children[0].text, "Mã số thuế: [Mã số thuế 2]");
roundTrip(doc.tree, "văn bản nhập vào", false);

// File Word: gói zip tối thiểu chứa word/document.xml.
const xml = '<w:document><w:body><w:p><w:r><w:t>Điều 1. A &amp; B</w:t></w:r></w:p><w:p><w:r><w:t xml:space="preserve">Dòng </w:t><w:tab/><w:t>hai</w:t></w:r></w:p></w:body></w:document>';
const name = Buffer.from("word/document.xml");
const data = deflateRawSync(Buffer.from(xml));
const localHead = Buffer.alloc(30);
localHead.writeUInt32LE(0x04034b50, 0);
localHead.writeUInt16LE(name.length, 26);
const central = Buffer.alloc(46);
central.writeUInt32LE(0x02014b50, 0);
central.writeUInt16LE(8, 10);
central.writeUInt32LE(data.length, 20);
central.writeUInt16LE(name.length, 28);
const eocd = Buffer.alloc(22);
eocd.writeUInt32LE(0x06054b50, 0);
eocd.writeUInt16LE(1, 10);
eocd.writeUInt32LE(30 + name.length + data.length, 16);
const zip = Buffer.concat([localHead, name, data, central, name, eocd]);
const words = await imp.docxText(zip.buffer.slice(zip.byteOffset, zip.byteOffset + zip.length));
assert.deepEqual(words.split("\n").filter(Boolean), ["Điều 1. A & B", "Dòng  hai"]);
await assert.rejects(imp.docxText(new ArrayBuffer(40)), /không hợp lệ/);

// ---- Căn lề, đậm, nghiêng ----
const runs = (line) => style.lineFormat(style.toMarks(line)).runs.map((r) => [r.text, r.bold, r.italic]);
assert.deepEqual(runs("a **b** *c* ***d*** e"), [
  ["a ", false, false], ["b", true, false], [" ", false, false], ["c", false, true],
  [" ", false, false], ["d", true, true], [" e", false, false],
]);
assert.deepEqual(runs("*x **y** z*"), [["x ", false, true], ["y", true, true], [" z", false, true]]);
assert.deepEqual(runs("2 * 3 = 6 và 4 * 5"), [["2 * 3 = 6 và 4 * 5", false, false]], "dấu sao rời giữ nguyên");

const apply = (text, from, to, mark) => style.toggleMark(text, from, to, mark).text;
assert.equal(apply("ab cd ef", 2, 6, "**"), "ab **cd** ef", "bỏ khoảng trắng thừa");
assert.equal(apply("ab **cd** ef", 5, 7, "**"), "ab cd ef", "bấm lại thì bỏ");
assert.equal(apply("ab **cd** ef", 3, 9, "**"), "ab cd ef");
assert.equal(apply("ab **cd** ef", 5, 7, "*"), "ab ***cd*** ef", "thêm nghiêng vào chữ đậm");
assert.equal(apply("ab ***cd*** ef", 6, 8, "*"), "ab **cd** ef");
assert.equal(apply("một\nhai", 0, 0, "*"), "*một*\n*hai*", "không chọn gì thì cả khối, từng dòng");

let styled = s.insertNode([], s.newNode("text", "**Tên:** [Tên công trình] *ghi rõ*"), null, 0);
styled = s.insertNode(styled, s.newNode("article", "Giá"), null, 1);
styled = s.toggleAlign(s.toggleAlign(styled, styled[0].id, "center"), styled[1].id, "right");
const marked = roundTrip(styled, "định dạng", false).split("\n");
const line = marked.find((l) => l.includes("{{ten_cong_trinh}}") && !l.startsWith("[KHUNG]"));
assert.equal(style.lineFormat(line).align, "center");
assert.equal(style.stripMarks(line.slice(2)), "Tên: {{ten_cong_trinh}} ghi rõ");
assert.ok(marked.some((l) => style.lineFormat(l).align === "right" && l.endsWith("ĐIỀU 1. GIÁ")));
assert.equal(s.toggleAlign(styled, styled[0].id, "center")[0].align, undefined, "bấm lại thì bỏ căn lề");

console.log("OK: khung tự dựng và nhập văn bản");
