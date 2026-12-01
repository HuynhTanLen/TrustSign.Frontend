// Tự kiểm tra kho mẫu hợp đồng: node scripts/check-templates.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const load = (source) => {
  const js = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(js).toString("base64")}`);
};

const lib = await load(
  read("src/lib/contract-format.ts").replace(
    /^import \{ detectVariables \}.*$/m,
    "const detectVariables = (c: string) => [...new Set(Array.from(c.matchAll(/\\{\\{([a-zA-Z0-9_]+)\\}\\}/g), (m) => m[1]))];",
  ),
);

// Lấy đúng các hàm nhận diện kiểu trường mà form soạn hợp đồng đang dùng.
const page = read("src/app/app/contracts/new/page.tsx");
const pick = (name) => {
  const found = page.match(new RegExp(`^function ${name}\\([\\s\\S]*?^}`, "m"));
  assert.ok(found, `không tìm thấy hàm ${name}`);
  return `export ${found[0]}`;
};
const form = await load(["isStartDateField", "isDurationOrEndDateField", "isMoneyField"].map(pick).join("\n"));

const templates = lib.REFERENCE_TEMPLATES;
assert.equal(templates.length, 15);
assert.equal(new Set(templates.map((t) => t.id)).size, templates.length, "trùng id mẫu");
// Mỗi loại theo khoản 1 Điều 82 Luật Xây dựng 2025 phải có ít nhất một mẫu.
for (const id of ["xd-tu-van-thiet-ke", "xd-thi-cong", "xd-vat-lieu", "xd-ep", "xd-ec", "xd-pc", "xd-epc", "xd-chia-khoa", "xd-khac"]) {
  assert.ok(templates.some((t) => t.id === id), `thiếu mẫu ${id}`);
}
// Loại không có phần thi công không được nhắc đến việc khởi công, thi công dở dang.
for (const id of ["xd-ep", "xd-khac"]) {
  const text = templates.find((t) => t.id === id).clauses.map((c) => c.body).join("\n");
  assert.ok(!/khởi công|(dừng|ngừng) thi công|nhật ký thi công|mốc giới/.test(text), `${id}: còn câu chữ của mẫu thi công`);
}

const byKey = (fields) => [...fields].sort((a, b) => a.key.localeCompare(b.key));
const clauseShape = (clauses) => clauses.map((c) => ({ title: c.title.toUpperCase(), body: c.body }));

/** Dựng văn bản rồi bóc tách lại phải ra đúng cấu trúc ban đầu. */
function roundTrip(t, label = t.id) {
  const content = lib.buildFormattedContractFromBlueprint(t);
  const parsed = lib.parseTemplateIntoBlueprint(t.name, content);
  assert.deepEqual(parsed.legalBasis, t.legalBasis, `${label}: căn cứ`);
  assert.equal(parsed.partyATitle, t.partyATitle.toUpperCase(), `${label}: tiêu đề Bên A`);
  assert.equal(parsed.partyBTitle, t.partyBTitle.toUpperCase(), `${label}: tiêu đề Bên B`);
  assert.deepEqual(byKey(parsed.fields), byKey(t.fields), `${label}: trường, nhãn hoặc mục bị lệch`);
  assert.deepEqual(clauseShape(parsed.clauses), clauseShape(t.clauses), `${label}: điều khoản`);
  assert.equal(lib.buildFormattedContractFromBlueprint({ name: t.name, ...parsed }), content, `${label}: dựng lại bị khác`);
  assert.ok(!/^\s*[-•+] /m.test(content), `${label}: còn gạch đầu dòng`);
  for (const f of t.fields) assert.ok(content.includes(`: {{${f.key}}}`), `${label}.${f.key}: không có chỗ điền trong thân văn bản`);
  return content;
}

for (const t of templates) {
  const keys = t.fields.map((f) => f.key);
  assert.equal(new Set(keys).size, keys.length, `${t.id}: trùng mã trường`);
  for (const c of t.clauses) {
    assert.ok(!c.body.includes("{{"), `${t.id}: điều khoản chứa biến`);
    if (lib.isContractDocument(t.name)) assert.ok(!c.body.includes("Mục III"), `${t.id}: còn trỏ tới Mục III`);
  }

  const content = roundTrip(t);
  if (lib.isContractDocument(t.name)) {
    assert.deepEqual(t.clauses.map((c) => c.title.replace(/^ĐIỀU \d+\. /, "")), lib.STANDARD_ARTICLES, `${t.id}: khung 21 điều`);
    const marks = ["[BÌA]", "[HẾT BÌA]", "PHẦN 1.", "PHẦN 2.", "PHẦN 3.", "PHẦN 4."].map((m) => content.indexOf(`\n${m}`));
    assert.ok(marks.every((at, i) => at > (marks[i - 1] ?? 0)), `${t.id}: thiếu hoặc sai thứ tự bìa, phần`);
    assert.match(content, /^9\.1\. /m, `${t.id}: chưa đánh số khoản`);
  }

  for (const f of t.fields) {
    const money = f.key.startsWith("gia_tri");
    assert.equal(form.isMoneyField(f.key, f.label), money, `${t.id}.${f.key}: nhận diện tiền sai`);
    assert.equal(form.isStartDateField(f.key), f.key === "ngay_hieu_luc", `${t.id}.${f.key}: nhận diện ngày sai`);
    assert.equal(form.isDurationOrEndDateField(f.key), f.key === "thoi_han_hop_dong", `${t.id}.${f.key}: nhận diện thời hạn sai`);
  }

  // Liên danh: thêm 3 công ty vẫn dựng, bóc tách đúng và đủ trên bìa.
  if (!lib.isContractDocument(t.name) || !lib.canBeConsortium(t.partyBTitle)) continue;
  const added = lib.consortiumFields(t.fields, 3);
  assert.equal(lib.consortiumSize([...t.fields, ...added]), 3, `${t.id}: số thành viên`);
  const joint = roundTrip({ ...t, fields: [...t.fields, ...added] }, `${t.id} (liên danh)`);
  for (const line of ["LIÊN DANH {{ten_lien_danh_ben_b}} GỒM:", "{{ten_ben_b2}}", "{{ten_ben_b3}}"]) {
    assert.ok(joint.includes(`\n${line}`), `${t.id}: bìa thiếu ${line}`);
  }
  assert.match(joint, /^2\.4\.1\. .*\{\{ten_ben_b2\}\}/m, `${t.id}: thành viên 2 chưa đánh số 3 cấp`);
  // Khối chữ ký liên danh: đủ thành viên theo thứ tự, đổi cách ký thì đọc lại đúng, không lẫn vào thân xem trước.
  assert.deepEqual(lib.consortiumSignature(joint), {
    joint: false,
    name: "{{ten_lien_danh_ben_b}}",
    members: ["{{ten_ben_b}}", "{{ten_ben_b2}}", "{{ten_ben_b3}}"],
  }, `${t.id}: khối chữ ký`);
  const together = roundTrip({ ...t, fields: [...t.fields, ...added], jointSignature: true }, `${t.id} (ký chung)`);
  assert.equal(lib.consortiumSignature(together).joint, true, `${t.id}: ký chung`);
  assert.ok(!/\[(CHỮ KÝ|LIÊN DANH|THÀNH VIÊN)\]/.test(lib.splitCover(together).body), `${t.id}: lộ dòng đánh dấu`);
  assert.equal(lib.consortiumSignature(content), null, `${t.id}: một công ty không có khối liên danh`);
  for (const f of added) assert.equal(form.isMoneyField(f.key, f.label), false, `${t.id}.${f.key}: nhận diện tiền sai`);
}
assert.deepEqual(templates.filter((t) => lib.canBeConsortium(t.partyBTitle)).map((t) => t.id).filter((id) => id === "xd-nha-o" || id === "xd-vat-lieu"), []);

// Mẫu doanh nghiệp đã lưu theo bố cục cũ (gạch đầu dòng, Mục I, II) vẫn đọc được.
const old = lib.parseTemplateIntoBlueprint(
  "Hợp đồng cũ",
  "Căn cứ Bộ luật Dân sự;\nI. BÊN BÁN:\n- Tên bên bán: {{ten_ben_a}}\nII. BÊN MUA:\n- Tên bên mua: {{ten_ben_b}}\nĐIỀU 1. NỘI DUNG\nHai bên thỏa thuận.",
);
assert.deepEqual(old.fields.map((f) => f.label), ["Tên bên bán", "Tên bên mua"]);
assert.equal(old.partyATitle, "BÊN BÁN");
assert.deepEqual(old.clauses, [{ title: "ĐIỀU 1. NỘI DUNG", body: "Hai bên thỏa thuận." }]);

console.log(`OK: ${templates.length} mẫu, ${templates.reduce((n, t) => n + t.fields.length, 0)} trường`);
