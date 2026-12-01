import { detectVariables } from "@/lib/api/templates";

export type FieldSection = "partyA" | "partyB" | "transaction";

export interface TemplateFieldItem {
  key: string;
  label: string;
  section: FieldSection;
  /** Số thứ tự Điều trong Phần 4 (1-based theo danh sách clauses) khi section === "transaction". */
  article?: number;
}

export interface TemplateClauseItem {
  title: string;
  body: string;
}

export interface ContractBlueprint {
  id: string;
  name: string;
  category: string;
  summary: string;
  /** Các dòng "Căn cứ ..." đặt trước phần thông tin các bên */
  legalBasis: string[];
  partyATitle: string;
  partyBTitle: string;
  fields: TemplateFieldItem[];
  clauses: TemplateClauseItem[];
}

/** Từ điển nhãn hiển thị tiếng Việt chuẩn cho mọi trường thông tin */
export const VARIABLE_LABELS: Record<string, string> = {
  // Bên A
  ten_ben_a: "Tên doanh nghiệp / Đơn vị (Bên A)",
  mst_ben_a: "Mã số thuế Bên A",
  cccd_ben_a: "Số CCCD Bên A",
  dai_dien_ben_a: "Người đại diện theo pháp luật Bên A",
  chuc_vu_ben_a: "Chức vụ người đại diện Bên A",
  dia_chi_ben_a: "Địa chỉ trụ sở Bên A",
  sdt_ben_a: "Số điện thoại Bên A",
  stk_ben_a: "Số tài khoản Bên A",
  ngan_hang_ben_a: "Ngân hàng Bên A",

  // Bên B
  ten_ben_b: "Tên đối tác / Khách hàng (Bên B)",
  mst_ben_b: "Mã số thuế Bên B",
  cccd_ben_b: "Số CCCD Bên B",
  dai_dien_ben_b: "Người đại diện Bên B",
  chuc_vu_ben_b: "Chức vụ người đại diện Bên B",
  dia_chi_ben_b: "Địa chỉ Bên B",
  sdt_ben_b: "Số điện thoại Bên B",
  ho_ten_nhan_vien: "Họ và tên người lao động",
  sinh_ngay_nhan_vien: "Ngày, tháng, năm sinh",
  gioi_tinh_nhan_vien: "Giới tính",
  cccd_nhan_vien: "Số CCCD / Định danh cá nhân (ngày cấp, nơi cấp)",
  dia_chi_nhan_vien: "Nơi cư trú",
  mst_nhan_vien: "Mã số thuế cá nhân",
  stk_nhan_vien: "Số tài khoản nhận thanh toán",
  ngan_hang_nhan_vien: "Ngân hàng nhận thanh toán",

  // Nội dung giao dịch
  ngay_hieu_luc: "Ngày bắt đầu hiệu lực",
  thoi_han_hop_dong: "Thời hạn thực hiện hợp đồng",
  gia_tri_hop_dong: "Tổng giá trị hợp đồng (VNĐ)",
  phuong_thuc_thanh_toan: "Phương thức & tiến độ thanh toán",
  muc_phat_vi_pham: "Mức phạt vi phạm",
  noi_dung_dich_vu: "Nội dung công việc / Dịch vụ cung cấp",
  ten_hang_hoa_tai_san: "Tên hàng hóa / Tài sản mua bán",
  so_luong_hang_hoa: "Số lượng, đơn vị tính",
  thong_so_ky_thuat: "Quy cách, chất lượng, thông số kỹ thuật",
  dia_diem_ban_giao: "Địa điểm giao nhận",
  thoi_gian_bao_hanh: "Thời hạn bảo hành",
  vi_tri_cong_viec: "Công việc phải làm / Chức danh chuyên môn",
  dia_diem_lam_viec: "Địa điểm làm việc",
  muc_luong_chinh: "Mức lương theo công việc, chức danh (VNĐ/tháng)",
  phu_cap_luong: "Phụ cấp lương (VNĐ/tháng)",
  cac_khoan_bo_sung: "Các khoản bổ sung khác",
  hinh_thuc_tra_luong: "Hình thức trả lương",
  ky_han_tra_luong: "Kỳ hạn trả lương",
  thoi_gio_lam_viec: "Thời giờ làm việc",
  dia_chi_mat_bang: "Địa chỉ mặt bằng / Văn phòng cho thuê",
  dien_tich_thue: "Diện tích thuê (m2)",
  muc_dich_thue: "Mục đích sử dụng",
  gia_thue_hang_thang: "Giá thuê hàng tháng (VNĐ/tháng)",
  tien_dat_coc: "Số tiền đặt cọc (VNĐ)",
  tong_tien_thue: "Tổng tiền thuê cả thời hạn",
  muc_dich_bao_mat: "Mục đích trao đổi thông tin bảo mật",
  so_hop_dong_goc: "Số và ngày ký hợp đồng gốc",
  ket_qua_nghiem_thu: "Kết quả đánh giá nghiệm thu",
  gia_tri_da_thanh_toan: "Số tiền đã thanh toán (VNĐ)",
  gia_tri_con_lai: "Số tiền còn phải thanh toán (VNĐ)",

  // Xây dựng
  stk_ben_b: "Số tài khoản Bên B",
  ngan_hang_ben_b: "Ngân hàng Bên B",
  ten_cong_trinh: "Tên công trình / Hạng mục",
  dia_diem_xay_dung: "Địa điểm xây dựng",
  quy_mo_cong_trinh: "Quy mô công trình",
  so_giay_phep_xay_dung: "Số giấy phép xây dựng",
  pham_vi_cong_viec: "Phạm vi, khối lượng công việc",
  loai_gia_hop_dong: "Loại giá hợp đồng",
  ty_le_tam_ung: "Tỷ lệ tạm ứng (%)",
  cac_dot_thanh_toan: "Các đợt thanh toán (thời điểm, tỷ lệ)",
  ty_le_giu_lai_bao_hanh: "Tỷ lệ giữ lại bảo hành (%)",
  bao_hanh_cong_trinh: "Thời gian bảo hành công trình",
  ho_so_ban_giao: "Hồ sơ bàn giao",
  nhan_su_giam_sat: "Nhân sự giám sát",
  ly_do_dieu_chinh: "Lý do điều chỉnh",
  noi_dung_dieu_chinh: "Nội dung, khối lượng điều chỉnh",
  gia_tri_truoc_dieu_chinh: "Giá trị hợp đồng trước điều chỉnh (VNĐ)",
  gia_tri_phat_sinh: "Giá trị tăng hoặc giảm (VNĐ)",
  gia_tri_sau_dieu_chinh: "Giá trị hợp đồng sau điều chỉnh (VNĐ)",
  lich_thi_cong_dieu_chinh: "Tiến độ sau điều chỉnh",
  dot_thanh_toan: "Đợt nghiệm thu, thanh toán số",
  khoi_luong_nghiem_thu: "Hạng mục, khối lượng nghiệm thu",
  gia_tri_nghiem_thu: "Giá trị nghiệm thu đợt này (VNĐ)",
  gia_tri_khau_tru_tam_ung: "Khấu trừ tạm ứng đợt này (VNĐ)",
  gia_tri_giu_lai: "Số tiền giữ lại bảo hành (VNĐ)",
  gia_tri_de_nghi_thanh_toan: "Số tiền đề nghị thanh toán (VNĐ)",
  email_ben_a: "Email Bên A",
  email_ben_b: "Email Bên B",
  dia_diem_giao_ket: "Địa điểm giao kết hợp đồng",
  bao_dam_thuc_hien: "Bảo đảm thực hiện hợp đồng, bảo lãnh tạm ứng",
  so_ngay_thanh_toan: "Số ngày thanh toán sau khi nhận hồ sơ hợp lệ",
  nha_thau_phu: "Nhà thầu phụ",
  muc_thuong: "Thưởng hoàn thành sớm",
  giai_quyet_tranh_chap: "Nơi giải quyết tranh chấp",
  nhiem_vu_du_an: "Nhiệm vụ dự án và hồ sơ đầu vào",
  so_ngay_phe_duyet: "Số ngày thẩm định, phê duyệt hồ sơ thiết kế",
  danh_muc_thiet_bi: "Danh mục vật tư, thiết bị chính",
  dao_tao_chuyen_giao: "Đào tạo, chuyển giao công nghệ",
  chi_tieu_cong_nang: "Chỉ tiêu công suất, tính năng",
  yeu_cau_san_pham: "Sản phẩm bàn giao và tiêu chí nghiệm thu",
  co_cau_gia: "Cơ cấu giá theo từng phần việc",
  bao_hanh_thiet_bi: "Thời gian bảo hành thiết bị",
  gioi_han_trach_nhiem: "Giới hạn trách nhiệm bồi thường",
  ten_goi_thau: "Số, tên gói thầu",
  ten_lien_danh_ben_b: "Tên liên danh",
  thoa_thuan_ben_b: "Thỏa thuận liên danh (số, ngày)",
  phan_viec_ben_b: "Phần việc, tỷ lệ đảm nhận",
};

/** Chuyển nhãn tiếng Việt bất kỳ (VD: "Biển số xe") sang mã biến chuẩn "bien_so_xe" */
export function slugifyVariableName(input: string): string {
  return input
    .trim()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/** Đăng ký nhãn hiển thị cho biến động do người dùng tự thêm */
export function registerVariableLabel(key: string, label: string): void {
  VARIABLE_LABELS[key] = label;
}

// ---- Căn cứ pháp lý dùng chung ----
// Lưu ý khi đặt mã trường: mã chứa "ben_a" -> Mục I, "ben_b"/"nhan_vien"/"doi_tac" -> Mục II (xem parseTemplateIntoBlueprint);
// "ngay_" -> ô chọn ngày mặc định hôm nay; "thoi_han" -> thời hạn; "tien_"/"gia_tri"/nhãn chứa "VNĐ" -> định dạng tiền.
const BLDS = "Bộ luật Dân sự số 91/2015/QH13 ngày 24/11/2015";
const LTM = "Luật Thương mại số 36/2005/QH11 ngày 14/6/2005";
const LGDDT = "Luật Giao dịch điện tử số 20/2023/QH15";
const NHU_CAU = "nhu cầu và khả năng thực tế của các bên";
const LXD = "Luật Xây dựng số 135/2025/QH15 ngày 10/12/2025";
const ND_CHAT_LUONG =
  "Nghị định số 207/2026/NĐ-CP ngày 15/6/2026 của Chính phủ về quản lý chất lượng, thi công xây dựng và bảo trì công trình xây dựng";
const ND_HOAT_DONG = "Nghị định số 217/2026/NĐ-CP ngày 19/6/2026 của Chính phủ về quản lý hoạt động xây dựng";
const ND_CHI_PHI = "Nghị định số 206/2026/NĐ-CP ngày 15/6/2026 của Chính phủ về quản lý chi phí đầu tư xây dựng";
const ND_HDXD =
  "Nghị định số 210/2026/NĐ-CP ngày 15/6/2026 của Chính phủ quy định chi tiết một số điều của Luật Xây dựng về hợp đồng xây dựng";

/** Đánh số "ĐIỀU n." tự động; mỗi phần tử của body là một đoạn (dòng) riêng, không chứa {{biến}}. */
function numbered(specs: [string, string[]][]): TemplateClauseItem[] {
  return specs.map(([title, body], i) => ({ title: `ĐIỀU ${i + 1}. ${title}`, body: body.join("\n") }));
}

const ESIGN: [string, string[]] = [
  "GIAO KẾT ĐIỆN TỬ VÀ HIỆU LỰC",
  [
    "Các bên giao kết văn bản này dưới dạng thông điệp dữ liệu theo Luật Giao dịch điện tử 2023; theo Điều 8 Luật này, thông tin trong thông điệp dữ liệu không bị phủ nhận giá trị pháp lý chỉ vì được thể hiện dưới dạng thông điệp dữ liệu.",
    "Mỗi bên ký bằng chữ ký điện tử trên nền tảng TrustSign; nhật ký xác thực (email người ký, mã OTP, thời điểm ký) được lưu trữ làm căn cứ chứng minh việc giao kết.",
    "Văn bản có hiệu lực kể từ thời điểm bên cuối cùng hoàn tất ký, trừ trường hợp các bên thỏa thuận ngày hiệu lực khác tại Mục III.",
  ],
];

const FORCE_MAJEURE: [string, string[]] = [
  "SỰ KIỆN BẤT KHẢ KHÁNG",
  [
    "Sự kiện bất khả kháng là sự kiện xảy ra một cách khách quan, không thể lường trước được và không thể khắc phục được mặc dù đã áp dụng mọi biện pháp cần thiết và khả năng cho phép (khoản 1 Điều 156 Bộ luật Dân sự 2015).",
    "Bên gặp sự kiện bất khả kháng phải thông báo cho bên kia trong vòng 07 ngày kể từ khi sự kiện xảy ra và được miễn trách nhiệm đối với phần nghĩa vụ bị ảnh hưởng trong thời gian sự kiện diễn ra.",
  ],
];

const DISPUTE: [string, string[]] = [
  "GIẢI QUYẾT TRANH CHẤP",
  [
    "Tranh chấp phát sinh được giải quyết trước hết bằng thương lượng, hòa giải giữa các bên.",
    "Sau 30 ngày kể từ ngày một bên yêu cầu mà không thương lượng được, mỗi bên có quyền khởi kiện tại Tòa án nhân dân có thẩm quyền, hoặc đưa ra Trọng tài thương mại nếu các bên có thỏa thuận trọng tài bằng văn bản theo Luật Trọng tài thương mại 2010.",
  ],
];

const PENALTY_COMMERCIAL: [string, string[]] = [
  "PHẠT VI PHẠM VÀ BỒI THƯỜNG THIỆT HẠI",
  [
    "Bên vi phạm nghĩa vụ phải chịu phạt theo mức nêu tại Mục III; đối với quan hệ thương mại, mức phạt không vượt quá 8% giá trị phần nghĩa vụ bị vi phạm (Điều 301 Luật Thương mại 2005).",
    "Ngoài tiền phạt, bên vi phạm phải bồi thường thiệt hại thực tế phát sinh do hành vi vi phạm gây ra (Điều 302 Luật Thương mại 2005, Điều 360 Bộ luật Dân sự 2015).",
    "Bên chậm thanh toán phải trả lãi trên số tiền chậm trả tương ứng với thời gian chậm trả (Điều 306 Luật Thương mại 2005).",
  ],
];

// ---- Điều khoản dùng chung cho hợp đồng xây dựng ----
const PRIVATE_CAPITAL =
  "Hợp đồng áp dụng cho công trình sử dụng vốn của tổ chức, cá nhân; không dùng cho dự án đầu tư công hoặc dự án theo phương thức đối tác công tư.";

const SITE_SAFETY: [string, string[]] = [
  "AN TOÀN LAO ĐỘNG, PHÒNG CHÁY VÀ VỆ SINH MÔI TRƯỜNG",
  [
    "Bên thi công chịu trách nhiệm bảo đảm an toàn lao động, phòng cháy chữa cháy, an ninh công trường và vệ sinh môi trường trong suốt thời gian thi công.",
    "Người lao động trên công trường phải được huấn luyện an toàn, trang bị phương tiện bảo hộ và được tham gia bảo hiểm theo quy định pháp luật.",
    "Bên thi công bồi thường thiệt hại về người, tài sản và công trình lân cận do lỗi của mình gây ra.",
  ],
];

const VARIATION: [string, string[]] = [
  "THAY ĐỔI, PHÁT SINH VÀ SỬA ĐỔI HỢP ĐỒNG",
  [
    "Công việc phát sinh ngoài phạm vi đã thỏa thuận chỉ được thực hiện và thanh toán khi hai bên thống nhất khối lượng, đơn giá, thời hạn bằng phụ lục hợp đồng trước khi thực hiện.",
    "Mọi sửa đổi hợp đồng phải được lập thành văn bản theo Điều 84 Luật Xây dựng 2025; phụ lục đã ký là bộ phận không tách rời của hợp đồng.",
  ],
];

const SUSPENSION: [string, string[]] = [
  "TẠM DỪNG VÀ CHẤM DỨT HỢP ĐỒNG",
  [
    "Việc tạm dừng, chấm dứt hợp đồng thực hiện theo thỏa thuận tại hợp đồng này và Điều 85 Luật Xây dựng 2025; bên đề nghị phải thông báo bằng văn bản cho bên kia trước ít nhất 15 ngày.",
    "Bên giao việc được tạm dừng hoặc chấm dứt khi bên nhận việc không bảo đảm chất lượng, an toàn hoặc chậm tiến độ nghiêm trọng và không khắc phục sau khi được yêu cầu.",
    "Bên nhận việc được tạm dừng hoặc chấm dứt khi bên giao việc không thanh toán đúng thỏa thuận hoặc không bảo đảm điều kiện để thực hiện công việc.",
    "Khi chấm dứt, hai bên nghiệm thu và thanh toán phần công việc đã hoàn thành đạt yêu cầu; bên có lỗi chịu phạt và bồi thường theo hợp đồng.",
  ],
];

const PENALTY_AGREED: [string, string[]] = [
  "PHẠT VI PHẠM VÀ BỒI THƯỜNG THIỆT HẠI",
  [
    "Bên vi phạm chịu phạt theo mức hai bên thỏa thuận tại Mục III (Điều 418 Bộ luật Dân sự 2015, Điều 86 Luật Xây dựng 2025).",
    "Ngoài tiền phạt, bên vi phạm phải bồi thường thiệt hại thực tế do hành vi vi phạm gây ra (Điều 360 Bộ luật Dân sự 2015).",
    "Bên chậm thanh toán phải trả lãi trên số tiền chậm trả theo Điều 357 Bộ luật Dân sự 2015.",
  ],
];

// ---- Trường dùng chung ----
const partyA = (...fields: [string, string][]): TemplateFieldItem[] =>
  fields.map(([key, label]) => ({ key, label, section: "partyA" }));
const partyB = (...fields: [string, string][]): TemplateFieldItem[] =>
  fields.map(([key, label]) => ({ key, label, section: "partyB" }));
const deal = (...fields: [string, string][]): TemplateFieldItem[] =>
  fields.map(([key, label]) => ({ key, label, section: "transaction" }));

const COMPANY_A = partyA(
  ["ten_ben_a", "Tên doanh nghiệp (Bên A)"],
  ["mst_ben_a", "Mã số thuế Bên A"],
  ["dia_chi_ben_a", "Địa chỉ trụ sở Bên A"],
  ["dai_dien_ben_a", "Người đại diện Bên A"],
  ["chuc_vu_ben_a", "Chức vụ người đại diện Bên A"],
);
const COMPANY_B = partyB(
  ["ten_ben_b", "Tên doanh nghiệp (Bên B)"],
  ["mst_ben_b", "Mã số thuế Bên B"],
  ["dia_chi_ben_b", "Địa chỉ trụ sở Bên B"],
  ["dai_dien_ben_b", "Người đại diện Bên B"],
  ["chuc_vu_ben_b", "Chức vụ người đại diện Bên B"],
);
const BANK_A = partyA(["stk_ben_a", "Số tài khoản Bên A"], ["ngan_hang_ben_a", "Ngân hàng Bên A"]);
const BANK_B = partyB(["stk_ben_b", "Số tài khoản Bên B"], ["ngan_hang_ben_b", "Ngân hàng Bên B"]);

const WORKS = deal(
  ["ten_cong_trinh", "Tên công trình / Hạng mục"],
  ["dia_diem_xay_dung", "Địa điểm xây dựng"],
  ["pham_vi_cong_viec", "Phạm vi, khối lượng công việc"],
  ["loai_gia_hop_dong", "Loại giá hợp đồng"],
  ["gia_tri_hop_dong", "Giá trị hợp đồng (VNĐ, đã gồm VAT)"],
  ["ty_le_tam_ung", "Tỷ lệ tạm ứng (%)"],
  ["cac_dot_thanh_toan", "Các đợt thanh toán (thời điểm, tỷ lệ)"],
  ["ty_le_giu_lai_bao_hanh", "Tỷ lệ giữ lại bảo hành (%)"],
  ["ngay_hieu_luc", "Ngày khởi công"],
  ["thoi_han_hop_dong", "Thời hạn thi công"],
  ["bao_hanh_cong_trinh", "Thời gian bảo hành (tính từ ngày nghiệm thu bàn giao)"],
  ["muc_phat_vi_pham", "Mức phạt vi phạm (tỷ lệ %, tối đa 8%)"],
);

/**
 * Mẫu hợp đồng ngành xây dựng (vốn tư nhân) theo Luật Xây dựng 135/2025/QH15 và NĐ 210/2026/NĐ-CP (hiệu lực 01/7/2026).
 * Bên A luôn là bên soạn hợp đồng trên hệ thống: được tự điền thông tin doanh nghiệp và ký trước ở cột trái.
 * KHÔNG đưa vào: dự án đầu tư công / PPP (nhiều quy định bắt buộc riêng) và giao khoán cho tổ đội thợ
 * (dễ bị xem là hợp đồng lao động, NĐ 337/2025 buộc ký qua nhà cung cấp eContract được cấp phép).
 */
export const REFERENCE_TEMPLATES: ContractBlueprint[] = [
  {
    id: "xd-thi-cong",
    name: "Hợp đồng thi công xây dựng công trình",
    category: "Thi công xây dựng",
    summary: "27 điều theo khung Phụ lục VI Quyết định 1040/QĐ-BXD: chủ đầu tư (Bên A) giao nhà thầu thi công. Công trình vốn tư nhân.",
    legalBasis: [BLDS, LXD, ND_HDXD, ND_CHAT_LUONG, ND_HOAT_DONG, ND_CHI_PHI, LTM, LGDDT, NHU_CAU],
    partyATitle: "BÊN GIAO THẦU - CHỦ ĐẦU TƯ (BÊN A)",
    partyBTitle: "BÊN NHẬN THẦU THI CÔNG (BÊN B)",
    fields: [
      ...COMPANY_A,
      ...partyA(["sdt_ben_a", "Số điện thoại Bên A"], ["email_ben_a", "Email Bên A"]),
      ...BANK_A,
      ...COMPANY_B,
      ...partyB(["sdt_ben_b", "Số điện thoại Bên B"], ["email_ben_b", "Email Bên B"]),
      ...BANK_B,
      ...deal(
        ["ten_cong_trinh", "Tên gói thầu, công trình, dự án (nếu có)"],
        ["dia_diem_xay_dung", "Địa điểm xây dựng"],
        ["dia_diem_giao_ket", "Địa điểm giao kết hợp đồng"],
        ["pham_vi_cong_viec", "Phạm vi, khối lượng công việc"],
        ["loai_gia_hop_dong", "Loại giá hợp đồng"],
        ["gia_tri_hop_dong", "Giá trị hợp đồng (VNĐ, đã gồm thuế, phí)"],
        ["bao_dam_thuc_hien", "Bảo đảm thực hiện hợp đồng, bảo lãnh tạm ứng (tỷ lệ, hình thức, hạn nộp; ghi \"Không áp dụng\" nếu không có)"],
        ["ty_le_tam_ung", "Tỷ lệ tạm ứng (%)"],
        ["cac_dot_thanh_toan", "Các đợt thanh toán (thời điểm, tỷ lệ)"],
        ["so_ngay_thanh_toan", "Số ngày thanh toán sau khi nhận hồ sơ hợp lệ"],
        ["ty_le_giu_lai_bao_hanh", "Tỷ lệ giữ lại bảo hành (%)"],
        ["ngay_hieu_luc", "Ngày khởi công"],
        ["thoi_han_hop_dong", "Thời hạn thi công"],
        ["bao_hanh_cong_trinh", "Thời gian bảo hành (tính từ ngày chủ đầu tư nghiệm thu)"],
        ["nha_thau_phu", "Nhà thầu phụ và tỷ lệ công việc giao thầu phụ (ghi \"Không có\" nếu không dùng)"],
        ["muc_thuong", "Thưởng hoàn thành sớm (ghi \"Không áp dụng\" nếu không có)"],
        ["muc_phat_vi_pham", "Mức phạt chậm tiến độ và vi phạm (tỷ lệ %, tối đa 8%)"],
        ["giai_quyet_tranh_chap", "Nơi giải quyết tranh chấp (Tòa án hoặc trung tâm trọng tài cụ thể)"],
      ),
    ],
    clauses: numbered([
      ["GIẢI THÍCH TỪ NGỮ", [
        "Bên giao thầu là Bên A, Bên nhận thầu là Bên B; công trình, địa điểm và phạm vi công việc theo Mục III.",
        "Công trường là mặt bằng Bên A bàn giao để thi công cùng các vị trí khác được hai bên xác định.",
        "Ngày là ngày dương lịch; ngày làm việc không gồm thứ Bảy, Chủ nhật, ngày lễ, tết.",
        PRIVATE_CAPITAL,
      ]],
      ["HỒ SƠ HỢP ĐỒNG VÀ THỨ TỰ ƯU TIÊN", [
        "Hồ sơ hợp đồng gồm hợp đồng này, phụ lục và các tài liệu kèm theo; các tài liệu bổ sung và giải thích cho nhau.",
        "Khi có mâu thuẫn, trừ thỏa thuận khác, thứ tự ưu tiên là: thông báo chấp thuận chọn thầu; đơn dự thầu hoặc báo giá; thông tin tại Mục III; các điều khoản của hợp đồng này; hồ sơ mời thầu hoặc yêu cầu của Bên A; bản vẽ và chỉ dẫn kỹ thuật; hồ sơ dự thầu hoặc đề xuất của Bên B; biên bản đàm phán; tài liệu khác.",
        "Phụ lục sửa đổi ký sau được áp dụng đối với nội dung đã sửa đổi.",
      ]],
      ["LUẬT VÀ NGÔN NGỮ", [
        "Hợp đồng chịu sự điều chỉnh của pháp luật Việt Nam; ngôn ngữ sử dụng là tiếng Việt.",
      ]],
      ["THÔNG BÁO", [
        "Mọi đề nghị, yêu cầu, chấp thuận trong quá trình thực hiện phải bằng văn bản giấy hoặc thông điệp dữ liệu, nêu căn cứ và thời hạn trả lời.",
        "Mỗi bên cử người đại diện quản lý hợp đồng và thông báo phạm vi quyền hạn cho bên kia.",
        "Thông báo có hiệu lực từ khi bên nhận nhận được tại địa chỉ hoặc email nêu tại Mục I, Mục II.",
      ]],
      ["BẢO ĐẢM THỰC HIỆN VÀ BẢO LÃNH TẠM ỨNG", [
        "Bảo đảm thực hiện hợp đồng và bảo lãnh tạm ứng được áp dụng theo thỏa thuận tại Mục III.",
        "Bảo đảm thực hiện có hiệu lực đến khi công trình được nghiệm thu và chuyển sang bảo hành; Bên A hoàn trả khi Bên B hoàn thành nghĩa vụ.",
        "Bên B không được nhận lại bảo đảm nếu từ chối thực hiện hợp đồng đã có hiệu lực, hoặc chậm tiến độ do lỗi của mình mà từ chối gia hạn bảo đảm.",
        "Bảo lãnh tạm ứng (nếu có) do tổ chức tín dụng hợp pháp phát hành, nộp trước khi tạm ứng, giá trị giảm dần theo số tạm ứng đã thu hồi; tiền tạm ứng không tính lãi.",
      ]],
      ["NỘI DUNG VÀ KHỐI LƯỢNG CÔNG VIỆC", [
        "Bên B thi công theo phạm vi tại Mục III, bản vẽ thiết kế được duyệt (kể cả sửa đổi được chấp thuận), chỉ dẫn kỹ thuật và biên bản đàm phán.",
        "Công việc gồm: nhận và quản lý mặt bằng, mốc giới; cung cấp vật liệu, nhân lực, máy móc (trừ phần Bên A cấp); thi công, lắp đặt; thí nghiệm, chạy thử; phối hợp nghiệm thu; khắc phục sai sót; bảo đảm an toàn, môi trường; thu dọn công trường và bàn giao.",
      ]],
      ["CHẤT LƯỢNG, NGHIỆM THU VÀ BÀN GIAO", [
        "Chất lượng, nghiệm thu và bàn giao thực hiện theo Điều 9 Nghị định 210/2026/NĐ-CP và Nghị định 207/2026/NĐ-CP; công trình đúng thiết kế, quy chuẩn, tiêu chuẩn áp dụng.",
        "Vật liệu, thiết bị phải đúng nguồn gốc đã thỏa thuận và được nghiệm thu trước khi sử dụng; thí nghiệm do phòng thí nghiệm đủ điều kiện thực hiện.",
        "Bên A được vào công trường để kiểm tra. Bên B báo trước khi che khuất công việc; việc Bên A không tham gia kiểm tra không miễn trách nhiệm của Bên B.",
        "Nghiệm thu từng công việc, giai đoạn, hạng mục bằng biên bản; biên bản nghiệm thu hoàn thành công trình ghi rõ thời điểm bắt đầu tính bảo hành và thời gian bảo hành.",
        "Sai sót phải được sửa chữa, nếu không sửa được thì thay thế; bên gây sai sót chịu chi phí khắc phục, thí nghiệm, kiểm định và hậu quả về tiến độ.",
        "Nếu Bên B không khắc phục đúng hạn Bên A ấn định, Bên A được tự làm hoặc thuê đơn vị khác bằng chi phí của Bên B.",
      ]],
      ["THỜI GIAN VÀ TIẾN ĐỘ", [
        "Ngày khởi công và thời hạn thi công theo Mục III; Bên B lập tiến độ chi tiết trình Bên A chấp thuận trước khi khởi công và cập nhật khi tiến độ không còn phù hợp.",
        "Bên B được gia hạn khi Bên A chậm bàn giao mặt bằng, chậm thanh toán, thay đổi phạm vi hoặc thiết kế, hoặc khi có bất khả kháng, hoàn cảnh thay đổi cơ bản.",
        "Bên B chậm tiến độ do lỗi của mình phải lập tiến độ khắc phục theo yêu cầu của Bên A; việc đẩy sớm tiến độ do hai bên thỏa thuận cả chi phí.",
      ]],
      ["GIÁ HỢP ĐỒNG, TẠM ỨNG VÀ THANH TOÁN", [
        "Loại giá và giá trị hợp đồng theo Mục III, gồm chi phí thực hiện công việc và thuế, phí theo quy định; chỉ được điều chỉnh theo thỏa thuận tại hợp đồng này.",
        "Tạm ứng theo tỷ lệ tại Mục III, chỉ dùng cho việc thực hiện hợp đồng; thu hồi dần qua các đợt thanh toán và thu hồi hết khi giá trị thanh toán đạt 80% giá hợp đồng.",
        "Thanh toán theo các đợt tại Mục III. Hợp đồng theo đơn giá thanh toán theo khối lượng thực tế được nghiệm thu nhân đơn giá; hợp đồng trọn gói thanh toán theo tiến độ công việc hoàn thành.",
        "Hồ sơ thanh toán gồm biên bản nghiệm thu khối lượng, bảng giá trị kể cả phát sinh và đề nghị thanh toán ghi rõ khoản khấu trừ tạm ứng, giữ lại, số còn phải trả.",
        "Bên A thanh toán bằng đồng Việt Nam, chuyển khoản, trong số ngày tại Mục III; chậm trả phải chịu lãi theo thỏa thuận, nếu không thỏa thuận thì theo lãi suất quá hạn của ngân hàng Bên B mở tài khoản (khoản 5 Điều 28 Nghị định 210/2026/NĐ-CP).",
        "Khoản giữ lại theo tỷ lệ tại Mục III được trả khi Bên B hoàn thành nghĩa vụ bảo hành.",
      ]],
      ["SỬA ĐỔI HỢP ĐỒNG", [
        "Việc thay đổi khối lượng, tiến độ, đơn giá, giá hợp đồng phải phù hợp loại giá hợp đồng và được lập thành phụ lục trước khi thực hiện (Điều 84 Luật Xây dựng 2025).",
        "Giá hợp đồng được điều chỉnh khi xảy ra sự kiện bồi thường nêu tại hợp đồng này.",
      ]],
      ["QUYỀN VÀ NGHĨA VỤ CỦA BÊN A", [
        "Quyền: kiểm tra chất lượng, tiến độ, an toàn; yêu cầu thay người không đủ năng lực; yêu cầu tạm dừng khi vi phạm; từ chối nghiệm thu công việc không đạt; yêu cầu phạt và bồi thường.",
        "Nghĩa vụ: xin giấy phép xây dựng (nếu thuộc diện phải cấp phép); bàn giao mặt bằng, mốc giới, hồ sơ thiết kế đúng hạn; trả lời đề nghị của Bên B; bố trí vốn và thanh toán đúng hạn; tổ chức nghiệm thu; giữ bí mật thông tin; bồi thường thiệt hại do lỗi của mình.",
      ]],
      ["QUYỀN VÀ NGHĨA VỤ CỦA BÊN B", [
        "Quyền: đề xuất khối lượng phát sinh, thay đổi biện pháp thi công; từ chối thực hiện khi Bên A chưa đáp ứng điều kiện; yêu cầu nghiệm thu, thanh toán, trả lãi chậm trả và bồi thường.",
        "Nghĩa vụ: bố trí nhân lực, thiết bị đủ năng lực như đã cam kết; lập biện pháp thi công, nhật ký, hồ sơ hoàn công và hồ sơ thanh toán; định vị công trình đúng mốc; thi công đúng thiết kế, tiến độ, an toàn.",
        "Bên B đã khảo sát công trường trước khi chào giá; gặp điều kiện bất lợi không lường trước, di vật, cổ vật phải báo ngay cho Bên A.",
        "Bên B tự chịu chi phí đường tạm, vận chuyển, sửa hư hỏng do mình gây ra và dọn công trường sau nghiệm thu.",
      ]],
      ["TƯ VẤN QUẢN LÝ DỰ ÁN (NẾU CÓ)", [
        "Bên A thông báo cho Bên B tên và phạm vi ủy quyền của đơn vị tư vấn; đơn vị này không được sửa đổi hợp đồng.",
        "Chỉ dẫn của tư vấn lập bằng văn bản; chấp thuận hoặc kiểm tra của tư vấn không miễn trách nhiệm của Bên B. Thay đơn vị tư vấn phải báo trước cho Bên B.",
      ]],
      ["TƯ VẤN GIÁM SÁT THI CÔNG (NẾU CÓ)", [
        "Đơn vị giám sát thực hiện giám sát chất lượng, khối lượng, tiến độ, an toàn theo hợp đồng của đơn vị đó và pháp luật; không được sửa đổi hợp đồng này.",
        "Nếu không thuê tư vấn, Bên A tự thực hiện giám sát. Thay đơn vị giám sát phải báo trước cho Bên B.",
      ]],
      ["NHÀ THẦU PHỤ", [
        "Bên B sử dụng nhà thầu phụ theo thỏa thuận tại Mục III; nhà thầu phụ ngoài danh sách phải được Bên A chấp thuận bằng văn bản.",
        "Bên B chịu trách nhiệm trước Bên A về khối lượng, chất lượng, tiến độ, an toàn và sai sót của nhà thầu phụ.",
        "Bên A chỉ định nhà thầu phụ hoặc thanh toán trực tiếp cho nhà thầu phụ khi có thỏa thuận với Bên B.",
      ]],
      ["AN TOÀN LAO ĐỘNG, BẢO VỆ MÔI TRƯỜNG VÀ PHÒNG CHÁY CHỮA CHÁY", [
        "Bên B lập biện pháp an toàn cho người, công trình và công trình lân cận; đặt cảnh báo; huấn luyện và trang bị bảo hộ cho người lao động.",
        "Khi có sự cố, Bên B xử lý, báo cáo cơ quan có thẩm quyền và bồi thường thiệt hại do lỗi của mình.",
        "Bên B chống bụi, tiếng ồn, xử lý phế thải; các bên tuân thủ quy định phòng cháy, chữa cháy; phát hiện vi phạm thì được đình chỉ thi công.",
      ]],
      ["ĐIỆN, NƯỚC VÀ AN NINH CÔNG TRƯỜNG", [
        "Bên B tự cung cấp và trả chi phí điện, nước, dịch vụ cần thiết; được dùng nguồn sẵn có của Bên A nếu hai bên thỏa thuận.",
        "Bên B bảo vệ công trường, không cho người không có nhiệm vụ ra vào.",
      ]],
      ["TẠM DỪNG HỢP ĐỒNG", [
        "Được tạm dừng toàn bộ hoặc một phần công việc khi bên kia vi phạm nghiêm trọng, có sự kiện bất khả kháng, theo yêu cầu của cơ quan nhà nước hoặc do pháp luật thay đổi ảnh hưởng trực tiếp.",
        "Bên tạm dừng thông báo bằng văn bản lý do, thời điểm và hậu quả trước ít nhất 15 ngày, trừ bất khả kháng; không thông báo gây thiệt hại thì phải bồi thường.",
      ]],
      ["CHẤM DỨT HỢP ĐỒNG", [
        "Bên A được chấm dứt khi Bên B từ chối thực hiện, ngừng thi công 56 ngày liên tục làm ảnh hưởng nghiêm trọng tiến độ, không thực hiện bảo đảm hợp đồng, không khắc phục sai sót nghiêm trọng, phá sản hoặc cung cấp tài liệu gian dối.",
        "Bên B được chấm dứt khi công việc bị dừng quá 56 ngày liên tục do lỗi của Bên A mà không có lý do chính đáng, Bên A không thanh toán quá 56 ngày kể từ hạn thanh toán, hoặc Bên A phá sản.",
        "Một bên được chấm dứt khi bên kia chuyển nhượng hợp đồng cho bên thứ ba mà không được mình chấp thuận. Các mốc 56 ngày áp dụng theo khoản 2 Điều 27 Nghị định 210/2026/NĐ-CP, trừ thỏa thuận khác.",
        "Bên chấm dứt thông báo bằng văn bản, nêu lý do và căn cứ, trước ít nhất 28 ngày, trừ thỏa thuận khác (khoản 5 Điều 27 Nghị định 210/2026/NĐ-CP); không thông báo mà gây thiệt hại thì phải bồi thường.",
        "Khi chấm dứt, Bên B dừng thi công, bảo đảm an toàn, bàn giao tài liệu, vật tư đã được thanh toán; hai bên xác định giá trị đã thực hiện. Bên A được tạm giữ thanh toán để bù chi phí do lỗi của Bên B.",
        "Thỏa thuận giải quyết tranh chấp vẫn còn hiệu lực sau khi hợp đồng chấm dứt.",
      ]],
      ["BẢO HIỂM VÀ BẢO HÀNH", [
        "Các bên mua bảo hiểm bắt buộc theo pháp luật: Bên A mua bảo hiểm công trình; Bên B mua bảo hiểm cho người lao động, thiết bị của mình và trách nhiệm với bên thứ ba, trừ thỏa thuận khác phù hợp pháp luật.",
        "Thời gian bảo hành theo Mục III; công trình vốn khác có thể tham khảo mức tối thiểu 24 tháng (cấp đặc biệt, cấp I) và 12 tháng (cấp còn lại) tại Điều 32 Nghị định 207/2026/NĐ-CP. Thiết bị bảo hành không ngắn hơn thời hạn của nhà sản xuất.",
        "Bên B bắt đầu khắc phục hư hỏng do lỗi của mình trong vòng 21 ngày kể từ khi nhận thông báo; quá hạn, Bên A được thuê đơn vị khác và trừ chi phí vào khoản bảo hành.",
        "Khoản giữ lại hoặc bảo lãnh bảo hành chỉ được hoàn trả khi hết thời hạn bảo hành và Bên A xác nhận bằng văn bản Bên B đã hoàn thành trách nhiệm.",
      ]],
      ["RỦI RO, BẤT KHẢ KHÁNG VÀ HOÀN CẢNH THAY ĐỔI CƠ BẢN", [
        "Bất khả kháng là sự kiện khách quan, không thể lường trước và không thể khắc phục dù đã áp dụng mọi biện pháp cần thiết (Điều 156 Bộ luật Dân sự 2015); hoàn cảnh thay đổi cơ bản xác định theo Điều 420 Bộ luật này và pháp luật xây dựng.",
        "Bên bị ảnh hưởng thông báo bằng văn bản sớm nhất, được miễn trách nhiệm phần nghĩa vụ bị cản trở và được gia hạn tương ứng; nghĩa vụ thanh toán tiền không được miễn.",
        "Bên B chịu rủi ro về công trình, vật tư từ ngày khởi công đến ngày nghiệm thu bàn giao, trừ rủi ro do Bên A hoặc bất khả kháng.",
        "Khi hoàn cảnh thay đổi cơ bản, bên bị ảnh hưởng được đề nghị sửa đổi hợp đồng; nếu bất khả kháng làm ngừng việc quá 56 ngày liên tục, mỗi bên được thông báo chấm dứt và thanh toán phần đã thực hiện.",
      ]],
      ["SỰ KIỆN BỒI THƯỜNG", [
        "Sự kiện bồi thường gồm: Bên A chậm giao mặt bằng, bản vẽ, chỉ dẫn hoặc tạm ứng; yêu cầu thử nghiệm bổ sung mà không phát hiện sai sót; từ chối nhà thầu phụ không có lý do; nền đất xấu hơn đáng kể so với dự kiến hợp lý; yêu cầu xử lý tình huống đột xuất; nhà thầu khác của Bên A gây cản trở; chậm xác nhận hoàn thành không có lý do; rủi ro thuộc Bên A.",
        "Nếu sự kiện làm tăng chi phí hoặc kéo dài thời gian, Bên B được bổ sung giá và gia hạn theo chứng minh hợp lý; Bên B không cảnh báo sớm hoặc không hợp tác thì có thể không được bồi thường phần đó.",
      ]],
      ["THƯỞNG VÀ PHẠT VI PHẠM", [
        "Thưởng hoàn thành sớm theo thỏa thuận tại Mục III.",
        "Bên vi phạm chịu phạt theo mức tại Mục III (Điều 86 Luật Xây dựng 2025), không quá 8% giá trị phần nghĩa vụ bị vi phạm (Điều 301 Luật Thương mại 2005).",
        "Ngoài tiền phạt, bên vi phạm bồi thường thiệt hại thực tế (Điều 302 Luật Thương mại 2005, Điều 360 Bộ luật Dân sự 2015).",
      ]],
      ["KHIẾU NẠI VÀ GIẢI QUYẾT TRANH CHẤP", [
        "Khiếu nại phải bằng văn bản, kèm căn cứ và chứng cứ; bên nhận trả lời trong thời hạn hợp lý.",
        "Tranh chấp được thương lượng, hòa giải trong 30 ngày; không thành thì đưa ra Tòa án hoặc trọng tài nêu tại Mục III (chọn trọng tài thì đây là thỏa thuận trọng tài).",
        "Trong khi giải quyết tranh chấp, các bên tiếp tục thực hiện hợp đồng, trừ trường hợp pháp luật hoặc hợp đồng cho phép tạm dừng.",
      ]],
      ["QUYẾT TOÁN VÀ THANH LÝ", [
        "Trong 30 ngày kể từ ngày nghiệm thu hoàn thành toàn bộ, Bên B nộp hồ sơ quyết toán gồm biên bản nghiệm thu, bảng quyết toán (giá trị hoàn thành, phát sinh, đã thanh toán, còn lại), hồ sơ hoàn công, nhật ký thi công.",
        "Một bên không thực hiện quyết toán thì bên kia được tự quyết toán theo Điều 87 Luật Xây dựng 2025.",
        "Hợp đồng được thanh lý trong 45 ngày kể từ khi các bên hoàn thành nghĩa vụ hoặc hợp đồng chấm dứt.",
      ]],
      ["HIỆU LỰC HỢP ĐỒNG", [
        ...ESIGN[1].slice(0, 2),
        "Hợp đồng được giao kết tại địa điểm nêu tại Mục III, có hiệu lực từ thời điểm bên cuối cùng hoàn tất ký; nếu có bảo đảm thực hiện hợp đồng thì đồng thời phải được Bên A nhận đủ.",
      ]],
      ["ĐIỀU KHOẢN CHUNG", [
        "Hai bên cam kết thực hiện đúng hợp đồng; đề nghị của bên này phải được bên kia xem xét và trả lời.",
        "Phụ lục là bộ phận không tách rời của hợp đồng; mỗi bên lưu một bản điện tử có đầy đủ chữ ký.",
      ]],
    ]),
  },
  {
    id: "xd-nha-o",
    name: "Hợp đồng thi công xây dựng nhà ở riêng lẻ",
    category: "Thi công xây dựng",
    summary: "Nhà thầu (Bên A) thi công nhà cho chủ nhà là cá nhân (Bên B): quy mô, phần việc khoán, đợt thanh toán, bảo hành.",
    legalBasis: [BLDS, LXD, ND_HDXD, LGDDT, NHU_CAU],
    partyATitle: "BÊN NHẬN THẦU THI CÔNG (BÊN A)",
    partyBTitle: "BÊN GIAO THẦU - CHỦ NHÀ (BÊN B)",
    fields: [
      ...COMPANY_A,
      ...BANK_A,
      ...partyB(
        ["ten_ben_b", "Họ và tên chủ nhà (Bên B)"],
        ["cccd_ben_b", "Số CCCD Bên B"],
        ["dia_chi_ben_b", "Nơi cư trú Bên B"],
        ["sdt_ben_b", "Số điện thoại Bên B"],
      ),
      ...deal(
        ["dia_diem_xay_dung", "Địa điểm xây dựng"],
        ["quy_mo_cong_trinh", "Quy mô (số tầng, tổng diện tích sàn m²)"],
        ["so_giay_phep_xay_dung", "Số giấy phép xây dựng (ghi \"Được miễn\" nếu thuộc diện miễn)"],
        ["pham_vi_cong_viec", "Phạm vi khoán (trọn gói hoặc phần thô, nhân công) và vật liệu sử dụng"],
        ["gia_tri_hop_dong", "Giá trị hợp đồng (VNĐ)"],
        ["cac_dot_thanh_toan", "Các đợt thanh toán (thời điểm, tỷ lệ)"],
        ["ngay_hieu_luc", "Ngày khởi công"],
        ["thoi_han_hop_dong", "Thời hạn thi công"],
        ["bao_hanh_cong_trinh", "Thời gian bảo hành (tính từ ngày bàn giao nhà)"],
        ["muc_phat_vi_pham", "Mức phạt vi phạm"],
      ),
    ],
    clauses: numbered([
      ["ĐỐI TƯỢNG HỢP ĐỒNG", [
        "Bên B giao và Bên A nhận thi công nhà ở riêng lẻ với địa điểm, quy mô, phạm vi khoán và vật liệu nêu tại Mục III, theo bản vẽ được Bên B chấp thuận.",
      ]],
      ["CHẤT LƯỢNG VÀ NGHIỆM THU", [
        "Bên A thi công đúng bản vẽ, giấy phép xây dựng (nếu có) và quy chuẩn kỹ thuật; sử dụng đúng chủng loại vật liệu đã thỏa thuận.",
        "Hai bên nghiệm thu từng giai đoạn (móng, khung, mái, hoàn thiện) trước khi thi công giai đoạn tiếp theo.",
      ]],
      ["TIẾN ĐỘ VÀ THANH TOÁN", [
        "Bên A khởi công và bàn giao theo ngày, thời hạn nêu tại Mục III; thời hạn được cộng thêm khi ngừng thi công do lỗi của Bên B hoặc bất khả kháng.",
        "Bên B thanh toán theo các đợt nêu tại Mục III bằng chuyển khoản vào tài khoản của Bên A, sau khi giai đoạn tương ứng được nghiệm thu.",
      ]],
      ["BẢO HÀNH", [
        "Bên A bảo hành nhà trong thời gian nêu tại Mục III, sửa chữa bằng chi phí của mình các hư hỏng như nứt, thấm, bong tróc do lỗi thi công hoặc vật liệu Bên A cung cấp.",
      ]],
      SITE_SAFETY,
      ["QUYỀN VÀ NGHĨA VỤ CỦA CÁC BÊN", [
        "Bên B bàn giao mặt bằng, giấy tờ về quyền sử dụng đất và giấy phép xây dựng (nếu có), cung cấp điện nước phục vụ thi công theo thỏa thuận, được kiểm tra công việc bất kỳ lúc nào.",
        "Bên A bố trí thợ có tay nghề, quản lý công nhân, không chuyển giao toàn bộ công việc cho người khác khi chưa được Bên B đồng ý.",
      ]],
      VARIATION,
      PENALTY_AGREED,
      SUSPENSION,
      FORCE_MAJEURE,
      DISPUTE,
      ESIGN,
    ]),
  },
  {
    id: "xd-thau-phu",
    name: "Hợp đồng thầu phụ thi công xây dựng",
    category: "Thi công xây dựng",
    summary: "Nhà thầu chính (Bên A) giao một phần công việc cho nhà thầu phụ (Bên B), gắn với hợp đồng thầu chính.",
    legalBasis: [BLDS, LXD, ND_HDXD, LTM, LGDDT, NHU_CAU],
    partyATitle: "NHÀ THẦU CHÍNH (BÊN A)",
    partyBTitle: "NHÀ THẦU PHỤ (BÊN B)",
    fields: [
      ...COMPANY_A,
      ...COMPANY_B,
      ...BANK_B,
      ...deal(["so_hop_dong_goc", "Số và ngày ký hợp đồng thầu chính"]),
      ...WORKS,
    ],
    clauses: numbered([
      ["ĐỐI TƯỢNG VÀ QUAN HỆ VỚI HỢP ĐỒNG THẦU CHÍNH", [
        "Bên A giao và Bên B nhận thi công phần công việc nêu tại Mục III, thuộc hợp đồng thầu chính cũng nêu tại Mục III.",
        "Bên A bảo đảm được phép giao thầu phụ phần việc này theo hợp đồng thầu chính hoặc đã được chủ đầu tư chấp thuận; Bên B không được giao lại phần việc cho bên khác.",
        PRIVATE_CAPITAL,
      ]],
      ["CHẤT LƯỢNG, TIẾN ĐỘ VÀ NGHIỆM THU", [
        "Bên B tuân thủ thiết kế, tiêu chuẩn kỹ thuật, tiến độ của hợp đồng thầu chính đối với phần việc được giao và chỉ dẫn của Bên A.",
        "Khối lượng của Bên B được hai bên nghiệm thu bằng biên bản; nghiệm thu này không thay thế nghiệm thu của chủ đầu tư.",
      ]],
      ["GIÁ, TẠM ỨNG, THANH TOÁN VÀ QUYẾT TOÁN", [
        "Giá trị, loại giá, tỷ lệ tạm ứng và các đợt thanh toán theo Mục III; Bên A thanh toán bằng chuyển khoản vào tài khoản của Bên B trên cơ sở biên bản nghiệm thu và hồ sơ hợp lệ.",
        "Sau khi phần việc được nghiệm thu, hai bên quyết toán và thanh lý hợp đồng theo Điều 87 Luật Xây dựng 2025.",
      ]],
      ["BẢO HÀNH", [
        "Bên B bảo hành phần việc của mình trong thời gian nêu tại Mục III; Bên A giữ lại khoản bảo hành theo tỷ lệ nêu tại Mục III và hoàn trả khi Bên B hoàn thành nghĩa vụ.",
      ]],
      SITE_SAFETY,
      ["TRÁCH NHIỆM CỦA CÁC BÊN", [
        "Bên A bàn giao mặt bằng, bản vẽ, điều phối công trường và thanh toán đúng hạn cho Bên B.",
        "Bên A vẫn chịu trách nhiệm trước chủ đầu tư về phần việc giao thầu phụ; Bên B bồi hoàn cho Bên A thiệt hại phát sinh do lỗi của Bên B.",
      ]],
      VARIATION,
      PENALTY_COMMERCIAL,
      SUSPENSION,
      FORCE_MAJEURE,
      DISPUTE,
      ESIGN,
    ]),
  },
  {
    id: "xd-tu-van-thiet-ke",
    name: "Hợp đồng tư vấn thiết kế xây dựng",
    category: "Tư vấn xây dựng",
    summary: "Chủ đầu tư (Bên A) thuê đơn vị tư vấn (Bên B) lập hồ sơ thiết kế: phạm vi, hồ sơ bàn giao, chỉnh sửa, quyền tác giả.",
    legalBasis: [BLDS, LXD, ND_HDXD, LTM, LGDDT, NHU_CAU],
    partyATitle: "CHỦ ĐẦU TƯ (BÊN A)",
    partyBTitle: "ĐƠN VỊ TƯ VẤN THIẾT KẾ (BÊN B)",
    fields: [
      ...COMPANY_A,
      ...COMPANY_B,
      ...BANK_B,
      ...deal(
        ["ten_cong_trinh", "Tên công trình / Hạng mục"],
        ["dia_diem_xay_dung", "Địa điểm xây dựng"],
        ["pham_vi_cong_viec", "Phạm vi, yêu cầu thiết kế"],
        ["ho_so_ban_giao", "Hồ sơ bàn giao (thành phần, số bộ)"],
        ["gia_tri_hop_dong", "Giá trị hợp đồng (VNĐ, đã gồm VAT)"],
        ["ty_le_tam_ung", "Tỷ lệ tạm ứng (%)"],
        ["cac_dot_thanh_toan", "Các đợt thanh toán (thời điểm, tỷ lệ)"],
        ["ngay_hieu_luc", "Ngày bắt đầu thực hiện"],
        ["thoi_han_hop_dong", "Thời hạn hoàn thành hồ sơ"],
        ["muc_phat_vi_pham", "Mức phạt vi phạm (tỷ lệ %, tối đa 8%)"],
      ),
    ],
    clauses: numbered([
      ["ĐỐI TƯỢNG VÀ YÊU CẦU THIẾT KẾ", [
        "Bên B lập hồ sơ thiết kế theo phạm vi, yêu cầu nêu tại Mục III, phù hợp quy chuẩn, tiêu chuẩn áp dụng và nhiệm vụ thiết kế được Bên A chấp thuận.",
        "Bên B bảo đảm đủ điều kiện năng lực; người chủ trì thiết kế có chứng chỉ hành nghề phù hợp theo quy định pháp luật.",
        PRIVATE_CAPITAL,
      ]],
      ["BÀN GIAO, NGHIỆM THU VÀ CHỈNH SỬA", [
        "Bên B bàn giao hồ sơ theo thành phần, số lượng và thời hạn nêu tại Mục III, kèm tệp điện tử.",
        "Bên B chỉnh sửa hồ sơ bằng chi phí của mình khi sai sót do lỗi của Bên B hoặc theo ý kiến thẩm tra, thẩm định trong phạm vi nhiệm vụ đã thỏa thuận.",
        "Bên B giải thích thiết kế và phối hợp xử lý vướng mắc trong quá trình thi công theo yêu cầu của Bên A.",
      ]],
      ["GIÁ, TẠM ỨNG VÀ THANH TOÁN", [
        "Bên A tạm ứng và thanh toán theo Mục III bằng chuyển khoản vào tài khoản của Bên B, trên cơ sở hồ sơ được nghiệm thu.",
      ]],
      ["QUYỀN ĐỐI VỚI HỒ SƠ THIẾT KẾ", [
        "Quyền tài sản đối với hồ sơ thiết kế thuộc Bên A kể từ khi Bên A thanh toán đầy đủ; quyền nhân thân của tác giả được bảo vệ theo pháp luật về sở hữu trí tuệ.",
        "Bên B bảo đảm hồ sơ không xâm phạm quyền sở hữu trí tuệ của bên thứ ba và giữ bí mật thông tin dự án.",
      ]],
      ["QUYỀN VÀ NGHĨA VỤ CỦA BÊN A", [
        "Cung cấp thông tin, tài liệu, số liệu khảo sát cần thiết; phản hồi hồ sơ đúng thời hạn hai bên thống nhất.",
      ]],
      VARIATION,
      PENALTY_COMMERCIAL,
      SUSPENSION,
      FORCE_MAJEURE,
      DISPUTE,
      ESIGN,
    ]),
  },
  {
    id: "xd-tu-van-giam-sat",
    name: "Hợp đồng tư vấn giám sát thi công xây dựng",
    category: "Tư vấn xây dựng",
    summary: "Chủ đầu tư (Bên A) thuê đơn vị giám sát (Bên B): phạm vi, nhân sự, báo cáo, trách nhiệm độc lập.",
    legalBasis: [BLDS, LXD, ND_HDXD, LTM, LGDDT, NHU_CAU],
    partyATitle: "CHỦ ĐẦU TƯ (BÊN A)",
    partyBTitle: "ĐƠN VỊ TƯ VẤN GIÁM SÁT (BÊN B)",
    fields: [
      ...COMPANY_A,
      ...COMPANY_B,
      ...BANK_B,
      ...deal(
        ["ten_cong_trinh", "Tên công trình / Hạng mục"],
        ["dia_diem_xay_dung", "Địa điểm xây dựng"],
        ["pham_vi_cong_viec", "Phạm vi giám sát"],
        ["nhan_su_giam_sat", "Nhân sự giám sát (họ tên, chứng chỉ hành nghề)"],
        ["gia_tri_hop_dong", "Giá trị hợp đồng (VNĐ, đã gồm VAT)"],
        ["cac_dot_thanh_toan", "Các đợt thanh toán (thời điểm, tỷ lệ)"],
        ["ngay_hieu_luc", "Ngày bắt đầu giám sát"],
        ["thoi_han_hop_dong", "Thời hạn giám sát"],
        ["muc_phat_vi_pham", "Mức phạt vi phạm (tỷ lệ %, tối đa 8%)"],
      ),
    ],
    clauses: numbered([
      ["ĐỐI TƯỢNG VÀ NỘI DUNG GIÁM SÁT", [
        "Bên B giám sát chất lượng, khối lượng, tiến độ, an toàn lao động và vệ sinh môi trường của công trình trong phạm vi nêu tại Mục III.",
        "Bên B kiểm tra vật liệu, thiết bị, biện pháp thi công và tham gia nghiệm thu công việc, giai đoạn, hạng mục hoàn thành.",
        PRIVATE_CAPITAL,
      ]],
      ["NHÂN SỰ VÀ BÁO CÁO", [
        "Bên B bố trí nhân sự nêu tại Mục III có mặt tại công trường phù hợp tiến độ; việc thay thế nhân sự phải được Bên A đồng ý bằng văn bản.",
        "Bên B ghi nhật ký giám sát, báo cáo định kỳ và báo ngay cho Bên A khi phát hiện sai phạm, nguy cơ mất an toàn.",
      ]],
      ["TÍNH ĐỘC LẬP VÀ TRÁCH NHIỆM", [
        "Bên B giám sát trung thực, khách quan; không thông đồng với nhà thầu thi công hoặc nhà cung cấp làm sai khối lượng, chất lượng.",
        "Bên B bồi thường thiệt hại do nghiệm thu sai, bỏ sót hoặc chậm xử lý do lỗi của mình.",
      ]],
      ["GIÁ VÀ THANH TOÁN", [
        "Bên A thanh toán theo các đợt nêu tại Mục III bằng chuyển khoản vào tài khoản của Bên B; thời gian giám sát kéo dài ngoài thỏa thuận được xử lý bằng phụ lục hợp đồng.",
      ]],
      ["QUYỀN VÀ NGHĨA VỤ CỦA BÊN A", [
        "Cung cấp hồ sơ thiết kế, hợp đồng thi công và thông báo cho nhà thầu về quyền hạn của đơn vị giám sát.",
      ]],
      VARIATION,
      PENALTY_COMMERCIAL,
      SUSPENSION,
      FORCE_MAJEURE,
      DISPUTE,
      ESIGN,
    ]),
  },
  {
    id: "xd-vat-lieu",
    name: "Hợp đồng cung cấp vật tư, thiết bị lắp đặt vào công trình",
    category: "Cung cấp vật tư, thiết bị",
    summary: "Theo BLDS 2015 (Điều 430 trở đi) và Luật Thương mại 2005: xi măng, thép, bê tông, thiết bị lắp đặt giao tại công trường.",
    legalBasis: [BLDS, LTM, LGDDT, NHU_CAU],
    partyATitle: "BÊN BÁN (BÊN A)",
    partyBTitle: "BÊN MUA (BÊN B)",
    fields: [
      ...COMPANY_A,
      ...BANK_A,
      ...COMPANY_B,
      ...deal(
        ["ten_hang_hoa_tai_san", "Tên vật tư, thiết bị"],
        ["so_luong_hang_hoa", "Số lượng, đơn vị tính"],
        ["thong_so_ky_thuat", "Quy cách, chất lượng, tiêu chuẩn"],
        ["gia_tri_hop_dong", "Tổng giá bán"],
        ["phuong_thuc_thanh_toan", "Phương thức & thời hạn thanh toán"],
        ["dia_diem_ban_giao", "Địa điểm giao nhận"],
        ["ngay_hieu_luc", "Ngày giao hàng"],
        ["muc_phat_vi_pham", "Mức phạt vi phạm (tỷ lệ %, tối đa 8%)"],
      ),
    ],
    clauses: numbered([
      ["HÀNG HÓA VÀ CHẤT LƯỢNG", [
        "Bên A bán cho Bên B vật liệu đúng chủng loại, số lượng, quy cách, tiêu chuẩn nêu tại Mục III; hàng hóa có nguồn gốc hợp pháp, không bị tranh chấp.",
        "Mỗi lô hàng kèm chứng chỉ xuất xứ, chứng chỉ chất lượng hoặc kết quả thử nghiệm theo quy định đối với loại vật liệu đó.",
      ]],
      ["GIAO NHẬN VÀ KIỂM TRA", [
        "Bên A giao hàng tại địa điểm, thời gian nêu tại Mục III; hai bên lập biên bản giao nhận ghi số lượng, tình trạng từng lô.",
        "Bên B được lấy mẫu thử nghiệm; lô hàng không đạt phải được Bên A thu hồi, đổi bằng chi phí của Bên A trong thời hạn hai bên thống nhất.",
      ]],
      ["CHUYỂN QUYỀN SỞ HỮU VÀ RỦI RO", [
        "Quyền sở hữu và rủi ro đối với vật liệu chuyển sang Bên B từ thời điểm giao nhận, trừ trường hợp các bên có thỏa thuận khác.",
      ]],
      ["THANH TOÁN", [
        "Bên B thanh toán theo giá và phương thức nêu tại Mục III; Bên A xuất hóa đơn hợp lệ theo quy định pháp luật.",
      ]],
      ["TRÁCH NHIỆM VỀ KHUYẾT TẬT", [
        "Bên A chịu trách nhiệm về khuyết tật của vật liệu không thể phát hiện khi giao nhận, kể cả thiệt hại gây ra cho công trình do khuyết tật đó.",
        "Thiết bị được bảo hành không ngắn hơn thời hạn của nhà sản xuất, tính từ khi nghiệm thu lắp đặt, vận hành (khoản 6 Điều 32 Nghị định 207/2026/NĐ-CP).",
      ]],
      PENALTY_COMMERCIAL,
      FORCE_MAJEURE,
      DISPUTE,
      ESIGN,
    ]),
  },
  {
    id: "xd-phu-luc",
    name: "Phụ lục hợp đồng xây dựng (phát sinh, điều chỉnh)",
    category: "Phụ lục, nghiệm thu & thanh lý",
    summary: "Ghi nhận khối lượng phát sinh, điều chỉnh giá và tiến độ của hợp đồng đã ký (Điều 84 Luật Xây dựng 2025).",
    legalBasis: [BLDS, LXD, "Hợp đồng gốc đã ký giữa hai bên nêu tại Mục III", LGDDT, NHU_CAU],
    partyATitle: "BÊN GIAO THẦU (BÊN A)",
    partyBTitle: "BÊN NHẬN THẦU (BÊN B)",
    fields: [
      ...COMPANY_A,
      ...COMPANY_B,
      ...deal(
        ["so_hop_dong_goc", "Số và ngày ký hợp đồng gốc"],
        ["ten_cong_trinh", "Tên công trình / Hạng mục"],
        ["ly_do_dieu_chinh", "Lý do điều chỉnh"],
        ["noi_dung_dieu_chinh", "Nội dung, khối lượng phát sinh hoặc điều chỉnh"],
        ["gia_tri_truoc_dieu_chinh", "Giá trị hợp đồng trước điều chỉnh (VNĐ)"],
        ["gia_tri_phat_sinh", "Giá trị tăng hoặc giảm (VNĐ)"],
        ["gia_tri_sau_dieu_chinh", "Giá trị hợp đồng sau điều chỉnh (VNĐ)"],
        ["lich_thi_cong_dieu_chinh", "Tiến độ sau điều chỉnh"],
        ["ngay_hieu_luc", "Ngày phụ lục có hiệu lực"],
      ),
    ],
    clauses: numbered([
      ["NỘI DUNG ĐIỀU CHỈNH", [
        "Hai bên thống nhất điều chỉnh hợp đồng gốc với lý do, nội dung và khối lượng nêu tại Mục III.",
      ]],
      ["GIÁ TRỊ, THANH TOÁN VÀ TIẾN ĐỘ", [
        "Giá trị hợp đồng và tiến độ sau điều chỉnh theo Mục III.",
        "Phần giá trị phát sinh được nghiệm thu và thanh toán theo phương thức của hợp đồng gốc.",
      ]],
      ["HIỆU LỰC", [
        "Phụ lục là bộ phận không tách rời của hợp đồng gốc (Điều 84 Luật Xây dựng 2025); các nội dung không được điều chỉnh vẫn giữ nguyên hiệu lực.",
        "Phụ lục được ký điện tử trên nền tảng TrustSign theo Luật Giao dịch điện tử 2023 và có hiệu lực từ ngày nêu tại Mục III, sau khi bên cuối cùng hoàn tất ký.",
      ]],
    ]),
  },
  {
    id: "xd-nghiem-thu",
    name: "Biên bản nghiệm thu khối lượng và đề nghị thanh toán đợt",
    category: "Phụ lục, nghiệm thu & thanh lý",
    summary: "Nhà thầu (Bên A) và bên giao thầu (Bên B) xác nhận khối lượng một đợt, khấu trừ tạm ứng, giữ lại bảo hành.",
    legalBasis: [BLDS, LXD, "Hợp đồng gốc đã ký giữa hai bên nêu tại Mục III", "Kết quả thực hiện công việc thực tế"],
    partyATitle: "BÊN NHẬN THẦU - BÊN ĐỀ NGHỊ THANH TOÁN (BÊN A)",
    partyBTitle: "BÊN GIAO THẦU (BÊN B)",
    fields: [
      ...COMPANY_A,
      ...BANK_A,
      ...COMPANY_B,
      ...deal(
        ["so_hop_dong_goc", "Số và ngày ký hợp đồng gốc"],
        ["ten_cong_trinh", "Tên công trình / Hạng mục"],
        ["dot_thanh_toan", "Đợt nghiệm thu, thanh toán số"],
        ["khoi_luong_nghiem_thu", "Hạng mục, khối lượng nghiệm thu"],
        ["ket_qua_nghiem_thu", "Kết quả đánh giá (đạt / tồn tại cần khắc phục)"],
        ["gia_tri_nghiem_thu", "Giá trị nghiệm thu đợt này (VNĐ)"],
        ["gia_tri_khau_tru_tam_ung", "Khấu trừ tạm ứng đợt này (VNĐ)"],
        ["gia_tri_giu_lai", "Giữ lại bảo hành đợt này (VNĐ)"],
        ["gia_tri_de_nghi_thanh_toan", "Số tiền đề nghị thanh toán (VNĐ)"],
        ["ngay_hieu_luc", "Ngày nghiệm thu"],
      ),
    ],
    clauses: numbered([
      ["NỘI DUNG NGHIỆM THU", [
        "Hai bên đã cùng kiểm tra, đo đếm hạng mục và khối lượng nêu tại Mục III, đối chiếu với thiết kế và hợp đồng gốc.",
        "Kết quả đánh giá theo Mục III; các tồn tại (nếu có) được Bên A khắc phục trong thời hạn hai bên thống nhất và nghiệm thu bổ sung bằng biên bản riêng.",
      ]],
      ["GIÁ TRỊ THANH TOÁN", [
        "Số tiền đề nghị thanh toán bằng giá trị nghiệm thu trừ khoản khấu trừ tạm ứng và khoản giữ lại bảo hành nêu tại Mục III.",
        "Biên bản này là căn cứ để Bên A xuất hóa đơn và Bên B thanh toán vào tài khoản của Bên A theo thời hạn của hợp đồng gốc.",
      ]],
      ["HIỆU LỰC", [
        "Biên bản là bộ phận không tách rời của hợp đồng gốc, được ký điện tử trên nền tảng TrustSign theo Luật Giao dịch điện tử 2023 và có hiệu lực từ thời điểm bên cuối cùng hoàn tất ký.",
        "Việc nghiệm thu đợt không làm giảm trách nhiệm của Bên A về chất lượng và bảo hành công trình.",
      ]],
    ]),
  },
  {
    id: "xd-thanh-ly",
    name: "Biên bản thanh lý hợp đồng xây dựng",
    category: "Phụ lục, nghiệm thu & thanh lý",
    summary: "Quyết toán công nợ, khoản giữ lại bảo hành và chấm dứt hợp đồng (Điều 87 Luật Xây dựng 2025, Điều 422 BLDS 2015).",
    legalBasis: [BLDS, LXD, "Hợp đồng gốc đã ký giữa hai bên nêu tại Mục III", "Hồ sơ quyết toán và tình hình thực hiện hợp đồng thực tế"],
    partyATitle: "BÊN A",
    partyBTitle: "BÊN B",
    fields: [
      ...COMPANY_A,
      ...COMPANY_B,
      ...deal(
        ["so_hop_dong_goc", "Số và ngày ký hợp đồng cần thanh lý"],
        ["ten_cong_trinh", "Tên công trình / Hạng mục"],
        ["gia_tri_hop_dong", "Tổng giá trị quyết toán (VNĐ)"],
        ["gia_tri_da_thanh_toan", "Số tiền đã thanh toán (VNĐ)"],
        ["gia_tri_con_lai", "Số tiền còn phải thanh toán (VNĐ)"],
        ["gia_tri_giu_lai", "Số tiền giữ lại bảo hành (VNĐ)"],
        ["bao_hanh_cong_trinh", "Thời gian bảo hành còn lại"],
        ["ngay_hieu_luc", "Ngày thanh lý"],
      ),
    ],
    clauses: numbered([
      ["TÌNH HÌNH THỰC HIỆN HỢP ĐỒNG", [
        "Hai bên xác nhận công việc theo hợp đồng gốc nêu tại Mục III đã được nghiệm thu, bàn giao và quyết toán với giá trị nêu tại Mục III.",
      ]],
      ["CÔNG NỢ", [
        "Số tiền còn phải thanh toán nêu tại Mục III được thanh toán trong vòng 15 ngày kể từ ngày ký biên bản này.",
        "Khoản giữ lại bảo hành nêu tại Mục III được hoàn trả khi hết thời gian bảo hành và nghĩa vụ bảo hành đã hoàn thành.",
      ]],
      ["NGHĨA VỤ CÒN HIỆU LỰC", [
        "Nghĩa vụ bảo hành trong thời gian còn lại nêu tại Mục III, nghĩa vụ bảo mật và thỏa thuận giải quyết tranh chấp tiếp tục có hiệu lực.",
      ]],
      ["HIỆU LỰC", [
        "Hợp đồng gốc được thanh lý theo Điều 87 Luật Xây dựng 2025 kể từ thời điểm hai bên hoàn tất ký biên bản này, trừ các nghĩa vụ còn hiệu lực nêu trên.",
        "Biên bản được ký điện tử trên nền tảng TrustSign theo Luật Giao dịch điện tử 2023.",
      ]],
    ]),
  },
];

// ---- Hợp đồng kết hợp (EP, EC, PC, EPC, chìa khóa trao tay) và hợp đồng xây dựng khác ----
// Khung 24 điều theo Phụ lục VII (EPC) Quyết định 1040/QĐ-BXD; loại không có mẫu công bố được lược theo phần việc.

interface CombinedKind {
  id: string;
  name: string;
  summary: string;
  /** Định nghĩa phần việc theo khoản 1 Điều 6 Nghị định 210/2026/NĐ-CP */
  scope: string;
  feasibility?: boolean;
  design?: boolean;
  supply?: boolean;
  build?: boolean;
}

const COMBINED_KINDS: CombinedKind[] = [
  {
    id: "xd-ep",
    name: "Hợp đồng thiết kế - cung cấp vật tư, thiết bị (EP)",
    summary: "Một nhà thầu thiết kế và mua sắm, cung cấp vật tư, thiết bị lắp đặt vào công trình.",
    scope: "thiết kế và cung cấp vật tư, thiết bị lắp đặt vào công trình",
    design: true,
    supply: true,
  },
  {
    id: "xd-ec",
    name: "Hợp đồng thiết kế - thi công xây dựng công trình (EC)",
    summary: "Một nhà thầu vừa thiết kế triển khai vừa thi công công trình.",
    scope: "thiết kế và thi công xây dựng công trình",
    design: true,
    build: true,
  },
  {
    id: "xd-pc",
    name: "Hợp đồng cung cấp vật tư, thiết bị - thi công xây dựng (PC)",
    summary: "Nhà thầu mua sắm vật tư, thiết bị và thi công theo thiết kế do chủ đầu tư cung cấp.",
    scope: "cung cấp vật tư, thiết bị và thi công xây dựng công trình",
    supply: true,
    build: true,
  },
  {
    id: "xd-epc",
    name: "Hợp đồng thiết kế - cung cấp vật tư, thiết bị - thi công (EPC)",
    summary: "24 điều theo khung Phụ lục VII Quyết định 1040/QĐ-BXD: thiết kế, mua sắm, thi công, chạy thử, bàn giao.",
    scope: "thiết kế, cung cấp vật tư, thiết bị, thi công, chạy thử, nghiệm thu và bàn giao công trình",
    design: true,
    supply: true,
    build: true,
  },
  {
    id: "xd-chia-khoa",
    name: "Hợp đồng chìa khóa trao tay",
    summary: "Nhà thầu làm trọn từ lập báo cáo nghiên cứu khả thi, thiết kế, mua sắm, thi công đến bàn giao.",
    scope: "lập báo cáo nghiên cứu khả thi, thiết kế, cung cấp vật tư, thiết bị, thi công, chạy thử, nghiệm thu và bàn giao toàn bộ công trình",
    feasibility: true,
    design: true,
    supply: true,
    build: true,
  },
  {
    id: "xd-khac",
    name: "Hợp đồng xây dựng khác",
    summary: "Công việc xây dựng không thuộc các loại trên (ví dụ bảo hiểm công trình, rà phá bom mìn).",
    scope: "xây dựng khác, thực hiện công việc không thuộc các loại tư vấn, thi công, cung cấp vật tư, thiết bị và hợp đồng kết hợp",
  },
];

function combinedTemplate(kind: CombinedKind): ContractBlueprint {
  const { feasibility, design, supply, build } = kind;
  const when = <T,>(on: boolean | undefined, ...items: T[]): T[] => (on ? items : []);
  const works = Boolean(supply || build);

  // Dùng lại điều khoản của mẫu thi công để mỗi quy định chỉ nằm ở một chỗ.
  const construction = REFERENCE_TEMPLATES.find((t) => t.id === "xd-thi-cong")!;
  const reuse = (title: string): string[] => {
    const found = construction.clauses.find((c) => c.title.endsWith(title));
    if (!found) throw new Error(`Mẫu thi công thiếu điều "${title}"`);
    return found.body.split("\n");
  };
  const ending = reuse("CHẤM DỨT HỢP ĐỒNG");
  const endingFor = (start: string) => ending.filter((line) => line.startsWith(start));
  // Đổi các câu của mẫu thi công cho khớp phần việc của từng loại.
  const swaps: [string, string][] = [
    ...when<[string, string]>(
      !build,
      ["từ ngày khởi công", "từ ngày bắt đầu thực hiện"],
      ["hồ sơ hoàn công, nhật ký thi công", "tài liệu bàn giao"],
      ["ngừng thi công", "ngừng thực hiện"],
      ["dừng thi công", "dừng thực hiện"],
      ["bàn giao mặt bằng, mốc giới, hồ sơ thiết kế đúng hạn", "cung cấp tài liệu, dữ liệu và điều kiện thực hiện đúng hạn"],
    ),
    ...when<[string, string]>(Boolean(design && build), ["mốc giới, hồ sơ thiết kế đúng hạn", "mốc giới, thiết kế cơ sở và dữ liệu đầu vào đúng hạn"]),
    ...when<[string, string]>(
      !works,
      ["công trình được nghiệm thu và chuyển sang bảo hành", "sản phẩm được nghiệm thu"],
      ["rủi ro về công trình, vật tư", "rủi ro về sản phẩm, tài liệu"],
    ),
  ];
  const fit = (lines: string[]) => lines.map((line) => swaps.reduce((s, [from, to]) => s.replace(from, to), line));
  const delivered = [
    ...when(design, "hồ sơ được duyệt"),
    ...when(supply, "thiết bị đã giao"),
    ...when(build, "hạng mục đã hoàn thành"),
  ].join(", ");

  const specs: [string, string[]][] = [
    ["GIẢI THÍCH TỪ NGỮ", [
      `Hợp đồng này là hợp đồng ${kind.scope} theo khoản 1 Điều 6 Nghị định 210/2026/NĐ-CP.`,
      "Bên giao thầu là Bên A, Bên nhận thầu là Bên B; công trình, địa điểm và phạm vi công việc theo Mục III.",
      PRIVATE_CAPITAL,
    ]],
    ["HỒ SƠ HỢP ĐỒNG VÀ THỨ TỰ ƯU TIÊN", reuse("HỒ SƠ HỢP ĐỒNG VÀ THỨ TỰ ƯU TIÊN")],
    ["QUY ĐỊNH CHUNG", [
      ...reuse("LUẬT VÀ NGÔN NGỮ"),
      ...reuse("THÔNG BÁO"),
      "Không bên nào chuyển nhượng hợp đồng khi chưa được bên kia chấp thuận bằng văn bản; các bên giữ bí mật thông tin dự án.",
      "Nếu Bên B là liên danh, các thành viên chịu trách nhiệm riêng rẽ và liên đới, thành viên đứng đầu được nêu trong thỏa thuận liên danh.",
    ]],
    ["PHẠM VI CÔNG VIỆC", [
      "Phạm vi công việc theo Mục III.",
      ...when(feasibility, "Lập báo cáo nghiên cứu khả thi theo nhiệm vụ dự án nêu tại Mục III và tham gia bảo vệ dự án."),
      ...when(design, "Thiết kế các bước sau thiết kế cơ sở hoặc thiết kế FEED được duyệt, gồm cả khảo sát phục vụ thiết kế nếu cần."),
      ...when(supply, "Mua sắm vật tư, thiết bị; làm thủ tục nhập khẩu nếu có, bảo hiểm, lưu kho, vận chuyển đến địa điểm giao nhận; phối hợp với nhà cung cấp, bên giữ bản quyền công nghệ; đào tạo, chuyển giao công nghệ theo Mục III."),
      ...when(build, "Thi công, lắp đặt, tổ chức công trường, công trình tạm, nhân lực, nhà thầu phụ và lập hồ sơ hoàn công."),
      "Công việc không nêu rõ nhưng cần thiết để đạt mục đích hợp đồng được coi là đã tính trong giá hợp đồng.",
    ]],
    ["YÊU CẦU ĐỐI VỚI CÔNG VIỆC VÀ SẢN PHẨM", [
      "Sản phẩm bàn giao đúng yêu cầu tại Mục III, quy chuẩn, tiêu chuẩn áp dụng và pháp luật.",
      ...when(
        design,
        "Hồ sơ thiết kế bàn giao theo thành phần, số lượng, thời hạn tại Mục III; Bên A thẩm định, phê duyệt trong số ngày tại Mục III kể từ khi nhận hồ sơ hợp lệ.",
        "Bên B chỉ triển khai phần việc khi thiết kế liên quan đã được duyệt; Bên B chịu chi phí sửa sai sót thiết kế của mình kể cả khi Bên A đã duyệt. Bên A chịu trách nhiệm về dữ liệu do mình cung cấp.",
      ),
      ...when(
        supply,
        "Trước khi mua sắm, Bên B trình yêu cầu kỹ thuật, công nghệ, xuất xứ nếu hai bên có thỏa thuận chấp thuận trước; nếu không, tuân theo thiết kế đã duyệt.",
        "Vật tư, thiết bị đúng danh mục tại Mục III, có chứng chỉ xuất xứ, chất lượng; loại phải kiểm định thì kiểm định trước khi dùng. Hàng không đạt bị từ chối và chuyển đi bằng chi phí của Bên B.",
        "Bên B giao đúng số lượng, địa điểm tại Mục III, báo trước thời điểm giao, cung cấp tài liệu kỹ thuật, hướng dẫn lắp đặt, vận hành, bảo trì.",
      ),
      ...when(
        build,
        "Thi công, lắp đặt đúng thiết kế được duyệt và chỉ dẫn của nhà sản xuất; vật liệu được nghiệm thu trước khi dùng; công việc che khuất phải báo Bên A trước.",
        ...reuse("AN TOÀN LAO ĐỘNG, BẢO VỆ MÔI TRƯỜNG VÀ PHÒNG CHÁY CHỮA CHÁY"),
      ),
    ]],
    ...when<[string, string[]]>(works, ["THỬ NGHIỆM VÀ CHẠY THỬ KHI HOÀN THÀNH", [
      "Bên B thông báo ngày sẵn sàng thử nghiệm; việc thử gồm kiểm tra tĩnh, chạy thử đơn động, liên động không tải và có tải theo tính chất thiết bị, công trình.",
      "Công suất, tính năng phải đạt chỉ tiêu tại Mục III; không đạt thì Bên B sửa chữa và thử lại bằng chi phí của mình.",
      "Nếu Bên B chậm thử nghiệm, Bên A được tự tổ chức với rủi ro và chi phí của Bên B. Nếu sau khi thử lại sản phẩm vẫn không đạt, ảnh hưởng cơ bản đến mục đích sử dụng, Bên A được từ chối nhận và yêu cầu bồi thường.",
    ]]),
    ["NGHIỆM THU CỦA BÊN A", [
      "Bên A nghiệm thu từng phần việc, hạng mục và toàn bộ bằng biên bản; không đồng ý nghiệm thu thì trả lời bằng văn bản nêu rõ lý do.",
      `Phần Bên A đưa vào sử dụng trước khi nghiệm thu được coi là đã tiếp nhận từ ngày sử dụng, trừ trách nhiệm ${works ? "bảo hành và " : ""}sai sót của Bên B.`,
      ...when(works, "Biên bản nghiệm thu hoàn thành ghi rõ thời điểm bắt đầu tính bảo hành, thời gian bảo hành."),
      "Việc nghiệm thu không miễn trách nhiệm của Bên B đối với khiếm khuyết do mình.",
    ]],
    ["THỜI GIAN VÀ TIẾN ĐỘ", [
      "Ngày bắt đầu và thời hạn hoàn thành theo Mục III. Bên B lập tiến độ tổng thể và chi tiết theo từng loại công việc trình Bên A chấp thuận.",
      ...when(supply, "Tiến độ thể hiện mốc bàn giao thiết bị chủ yếu, chủng loại và số lượng từng đợt."),
      "Bên B được gia hạn khi Bên A yêu cầu thay đổi, chậm trễ do Bên A hoặc cơ quan nhà nước, thay đổi chính sách, bất khả kháng.",
      "Bên B chậm tiến độ do lỗi của mình phải lập tiến độ khắc phục và chịu phạt theo hợp đồng.",
    ]],
    ["BẢO LÃNH THỰC HIỆN HỢP ĐỒNG VÀ TẠM ỨNG", fit(reuse("BẢO ĐẢM THỰC HIỆN VÀ BẢO LÃNH TẠM ỨNG"))],
    ["GIÁ HỢP ĐỒNG, TẠM ỨNG VÀ THANH TOÁN", [
      "Loại giá và giá trị hợp đồng theo Mục III, gồm chi phí trực tiếp, gián tiếp, bản quyền, thuế, phí và lợi nhuận; hợp đồng trọn gói không điều chỉnh giá, trừ khi thay đổi phạm vi hoặc trường hợp hai bên thỏa thuận.",
      "Tạm ứng theo tỷ lệ tại Mục III, chỉ dùng cho việc thực hiện hợp đồng (kể cả đặt cọc cho nhà sản xuất nếu có), thu hồi hết khi giá trị thanh toán đạt 80% giá hợp đồng.",
      `Thanh toán theo các đợt tại Mục III, gắn với sản phẩm được nghiệm thu${delivered ? ` của từng phần việc (${delivered})` : ""}.`,
      // Dòng cuối (giữ lại bảo hành) chỉ áp dụng khi có phần cung cấp hoặc thi công.
      ...reuse("GIÁ HỢP ĐỒNG, TẠM ỨNG VÀ THANH TOÁN").slice(3, works ? undefined : -1),
    ]],
    ["QUYỀN VÀ TRÁCH NHIỆM CỦA BÊN A", fit(reuse("QUYỀN VÀ NGHĨA VỤ CỦA BÊN A"))],
    ["TƯ VẤN CỦA BÊN A (NẾU CÓ)", reuse("TƯ VẤN QUẢN LÝ DỰ ÁN (NẾU CÓ)")],
    ["QUYỀN VÀ TRÁCH NHIỆM CỦA BÊN B", [
      "Bên B chịu trách nhiệm toàn bộ công việc trong phạm vi hợp đồng và sửa chữa sai sót.",
      "Cử người đại diện được Bên A chấp thuận; bố trí nhân sự, thiết bị đủ năng lực; báo cáo tiến độ hằng tháng; xin các giấy phép thuộc trách nhiệm của mình và nộp thuế, phí.",
      ...when(build, "Định vị đúng mốc giới; gặp địa chất không lường trước phải báo sớm để được xem xét gia hạn, bổ sung chi phí."),
      ...when(works, `Lập tài liệu vận hành, bảo trì${build ? " và hồ sơ hoàn công" : ""}; bản đầy đủ là điều kiện nghiệm thu.`),
      "Được yêu cầu thanh toán đúng hạn, được cung cấp điều kiện thực hiện và từ chối yêu cầu trái pháp luật.",
    ]],
    ["SỬA ĐỔI HỢP ĐỒNG", [
      "Mỗi bên được đề xuất thay đổi; Bên B chỉ thực hiện khi Bên A chấp thuận và hai bên đã ký phụ lục (Điều 84 Luật Xây dựng 2025).",
      "Bên B được từ chối đề xuất thay đổi và nêu lý do khi không có điều kiện thực hiện, làm giảm an toàn hoặc ảnh hưởng chỉ tiêu đã bảo đảm; trong khi chờ quyết định không được trì hoãn công việc.",
    ]],
    ["NHÀ THẦU PHỤ", [
      ...reuse("NHÀ THẦU PHỤ"),
      "Bên B không được giao lại toàn bộ công việc cho nhà thầu phụ.",
    ]],
    ["TẠM DỪNG VÀ CHẤM DỨT BỞI BÊN A", [
      "Bên A được tạm dừng khi Bên B không đạt yêu cầu chất lượng, tiến độ, an toàn sau khi đã được yêu cầu khắc phục.",
      ...fit(endingFor("Bên A được chấm dứt")),
      "Bên B giao lại toàn bộ công việc cho nhà thầu phụ không được chấp thuận cũng là căn cứ chấm dứt.",
      ...reuse("TẠM DỪNG HỢP ĐỒNG").slice(1),
      ...endingFor("Bên chấm dứt"),
      ...fit(endingFor("Khi chấm dứt")),
    ]],
    ["TẠM DỪNG VÀ CHẤM DỨT BỞI BÊN B", [
      "Bên B được tạm dừng khi Bên A không thanh toán đúng hạn và được gia hạn, bù chi phí phát sinh hợp lý.",
      ...endingFor("Bên B được chấm dứt"),
      ...endingFor("Một bên được chấm dứt"),
      ...endingFor("Bên chấm dứt"),
      ...endingFor("Thỏa thuận giải quyết tranh chấp"),
    ]],
    [works ? "BẢO HIỂM VÀ BẢO HÀNH" : "BẢO HIỂM", [
      "Các bên mua bảo hiểm bắt buộc theo pháp luật; trách nhiệm mua: Bên A bảo hiểm công trình, Bên B bảo hiểm người lao động, thiết bị của mình và trách nhiệm với bên thứ ba, trừ thỏa thuận khác phù hợp pháp luật.",
      ...when(build, "Công trình bảo hành theo thời gian tại Mục III; vốn khác có thể tham khảo mức tối thiểu tại Điều 32 Nghị định 207/2026/NĐ-CP."),
      ...when(supply, "Thiết bị bảo hành theo thời gian tại Mục III, không ngắn hơn thời hạn của nhà sản xuất."),
      ...when(works, ...reuse("BẢO HIỂM VÀ BẢO HÀNH").slice(2)),
    ]],
    ["TRÁCH NHIỆM ĐỐI VỚI SAI SÓT", [
      "Bên B hoàn thành phần việc còn dở và sửa mọi sai sót do thiết bị, vật liệu, thiết kế hoặc tay nghề không đúng hợp đồng bằng chi phí của mình.",
      "Nếu Bên B không sửa đúng thời hạn Bên A ấn định, Bên A được tự làm hoặc thuê đơn vị khác và thu chi phí, khấu trừ giá hợp đồng, hoặc thu hồi tiền đã trả cho phần mất giá trị sử dụng.",
    ]],
    ["THƯỞNG, PHẠT, BỒI THƯỜNG VÀ GIỚI HẠN TRÁCH NHIỆM", [
      ...reuse("THƯỞNG VÀ PHẠT VI PHẠM"),
      "Bên B bảo đảm sản phẩm không xâm phạm quyền sở hữu trí tuệ của bên thứ ba, trừ phần xuất phát từ thiết kế, dữ liệu do Bên A cung cấp.",
      "Trách nhiệm bồi thường được giới hạn theo Mục III; không áp dụng giới hạn khi có gian dối, cố ý vi phạm hoặc trường hợp pháp luật không cho phép giới hạn.",
    ]],
    ["RỦI RO, BẤT KHẢ KHÁNG VÀ HOÀN CẢNH THAY ĐỔI CƠ BẢN", fit(reuse("RỦI RO, BẤT KHẢ KHÁNG VÀ HOÀN CẢNH THAY ĐỔI CƠ BẢN"))],
    ["KHIẾU NẠI VÀ GIẢI QUYẾT TRANH CHẤP", [
      ...reuse("KHIẾU NẠI VÀ GIẢI QUYẾT TRANH CHẤP"),
      "Hai bên được thỏa thuận lập ban xử lý tranh chấp trước khi đưa ra Tòa án hoặc trọng tài; chi phí chia đôi, trừ thỏa thuận khác.",
    ]],
    ["QUYẾT TOÁN VÀ THANH LÝ", fit(reuse("QUYẾT TOÁN VÀ THANH LÝ"))],
    ["HIỆU LỰC HỢP ĐỒNG", [...reuse("HIỆU LỰC HỢP ĐỒNG"), ...reuse("ĐIỀU KHOẢN CHUNG")]],
  ];

  return {
    id: kind.id,
    name: kind.name,
    category: kind.id === "xd-khac" ? "Hợp đồng xây dựng khác" : "Hợp đồng kết hợp, chìa khóa trao tay",
    summary: `${kind.summary} Công trình vốn tư nhân.`,
    legalBasis: [BLDS, LXD, ND_HDXD, ND_CHAT_LUONG, ND_HOAT_DONG, LTM, LGDDT, NHU_CAU],
    partyATitle: "BÊN GIAO THẦU - CHỦ ĐẦU TƯ (BÊN A)",
    partyBTitle: "BÊN NHẬN THẦU (BÊN B)",
    fields: [
      // Hai bên ghi cùng bộ thông tin như mẫu thi công.
      ...construction.fields.filter((f) => f.section !== "transaction"),
      ...deal(
        ["ten_cong_trinh", "Tên gói thầu, công trình, dự án (nếu có)"],
        ["dia_diem_xay_dung", "Địa điểm xây dựng"],
        ["dia_diem_giao_ket", "Địa điểm giao kết hợp đồng"],
        ...when<[string, string]>(feasibility, ["nhiem_vu_du_an", "Nhiệm vụ dự án và hồ sơ đầu vào"]),
        ["pham_vi_cong_viec", "Phạm vi, khối lượng công việc"],
        ...when<[string, string]>(
          design,
          ["ho_so_ban_giao", "Hồ sơ thiết kế bàn giao (thành phần, số bộ, hạn trình)"],
          ["so_ngay_phe_duyet", "Số ngày Bên A thẩm định, phê duyệt hồ sơ thiết kế"],
        ),
        ...when<[string, string]>(
          supply,
          ["danh_muc_thiet_bi", "Danh mục vật tư, thiết bị chính (quy cách, xuất xứ, số lượng)"],
          ["dia_diem_ban_giao", "Địa điểm giao nhận vật tư, thiết bị"],
          ["dao_tao_chuyen_giao", "Đào tạo, chuyển giao công nghệ (ghi \"Không áp dụng\" nếu không có)"],
        ),
        ...when<[string, string]>(works, ["chi_tieu_cong_nang", "Chỉ tiêu công suất, tính năng phải đạt khi chạy thử"]),
        ...when<[string, string]>(!works && !design, ["yeu_cau_san_pham", "Sản phẩm bàn giao và tiêu chí nghiệm thu"]),
        ["loai_gia_hop_dong", "Loại giá hợp đồng"],
        ["gia_tri_hop_dong", "Giá trị hợp đồng (VNĐ, đã gồm thuế, phí)"],
        ...when<[string, string]>(design || works, ["co_cau_gia", "Cơ cấu giá theo từng phần việc"]),
        ["bao_dam_thuc_hien", "Bảo đảm thực hiện hợp đồng, bảo lãnh tạm ứng (tỷ lệ, hình thức, hạn nộp; ghi \"Không áp dụng\" nếu không có)"],
        ["ty_le_tam_ung", "Tỷ lệ tạm ứng (%)"],
        ["cac_dot_thanh_toan", "Các đợt thanh toán (thời điểm, tỷ lệ)"],
        ["so_ngay_thanh_toan", "Số ngày thanh toán sau khi nhận hồ sơ hợp lệ"],
        ...when<[string, string]>(works, ["ty_le_giu_lai_bao_hanh", "Tỷ lệ giữ lại bảo hành (%)"]),
        ["ngay_hieu_luc", "Ngày bắt đầu thực hiện"],
        ["thoi_han_hop_dong", "Thời hạn hoàn thành"],
        ...when<[string, string]>(build, ["bao_hanh_cong_trinh", "Thời gian bảo hành công trình (tính từ ngày Bên A nghiệm thu)"]),
        ...when<[string, string]>(supply, ["bao_hanh_thiet_bi", "Thời gian bảo hành thiết bị"]),
        ["nha_thau_phu", "Nhà thầu phụ và tỷ lệ công việc giao thầu phụ (ghi \"Không có\" nếu không dùng)"],
        ["muc_thuong", "Thưởng hoàn thành sớm (ghi \"Không áp dụng\" nếu không có)"],
        ["muc_phat_vi_pham", "Mức phạt chậm tiến độ và vi phạm (tỷ lệ %, tối đa 8%)"],
        ["gioi_han_trach_nhiem", "Giới hạn trách nhiệm bồi thường (ghi \"Không giới hạn\" nếu không thỏa thuận)"],
        ["giai_quyet_tranh_chap", "Nơi giải quyết tranh chấp (Tòa án hoặc trung tâm trọng tài cụ thể)"],
      ),
    ],
    clauses: numbered(specs),
  };
}

// Xếp trước nhóm phụ lục, nghiệm thu, thanh lý.
REFERENCE_TEMPLATES.splice(
  REFERENCE_TEMPLATES.findIndex((t) => t.id === "xd-phu-luc"),
  0,
  ...COMBINED_KINDS.map(combinedTemplate),
);

// ---- Khung chung của mọi hợp đồng: bìa, 4 phần, 21 điều ----

/** Phụ lục và biên bản giữ bố cục ngắn; mọi văn bản còn lại là hợp đồng đủ bìa và 4 phần. */
export function isContractDocument(name: string): boolean {
  return !/^\s*(phụ lục|biên bản)/i.test(name);
}

/** Tên 21 điều của Điều kiện chung, theo mục lục mẫu hợp đồng người dùng cung cấp (Điều 20 bổ sung). */
export const STANDARD_ARTICLES = [
  "GIẢI THÍCH TỪ NGỮ",
  "HỒ SƠ HỢP ĐỒNG VÀ THỨ TỰ ƯU TIÊN",
  "SỬ DỤNG TÀI LIỆU, THÔNG TIN LIÊN QUAN ĐẾN HỢP ĐỒNG VÀ BẢN QUYỀN",
  "TRAO ĐỔI THÔNG TIN",
  "LUẬT ÁP DỤNG VÀ NGÔN NGỮ SỬ DỤNG TRONG HỢP ĐỒNG",
  "NỘI DUNG, KHỐI LƯỢNG CÔNG VIỆC VÀ SẢN PHẨM CỦA HỢP ĐỒNG",
  "YÊU CẦU VỀ CHẤT LƯỢNG, SỐ LƯỢNG SẢN PHẨM",
  "THỜI GIAN VÀ TIẾN ĐỘ THỰC HIỆN HỢP ĐỒNG",
  "GIÁ HỢP ĐỒNG, TẠM ỨNG, THANH TOÁN",
  "NGHIỆM THU SẢN PHẨM",
  "QUYỀN, NGHĨA VỤ VÀ TRÁCH NHIỆM CỦA BÊN NHẬN THẦU",
  "QUYỀN, NGHĨA VỤ VÀ TRÁCH NHIỆM CỦA BÊN GIAO THẦU",
  "GIẢI QUYẾT TRANH CHẤP, KHIẾU NẠI",
  "RỦI RO, SỰ KIỆN BẤT KHẢ KHÁNG VÀ HOÀN CẢNH THAY ĐỔI CƠ BẢN",
  "NHÀ THẦU PHỤ",
  "NHÂN LỰC CỦA BÊN NHẬN THẦU",
  "SỬA ĐỔI HỢP ĐỒNG",
  "TẠM DỪNG VÀ CHẤM DỨT HỢP ĐỒNG",
  "QUYẾT TOÁN VÀ THANH LÝ HỢP ĐỒNG",
  "THƯỞNG, PHẠT VI PHẠM VÀ BỒI THƯỜNG THIỆT HẠI",
  "ĐIỀU KHOẢN CHUNG",
];

/** Nội dung dùng khi mẫu chưa có điều khoản riêng cho một điều. Dòng bắt đầu bằng "> " là mục con. */
const ARTICLE_DEFAULTS: string[][] = [
  ["Bên giao thầu và Bên nhận thầu là các bên ghi tại Phần 1.", "Ngày là ngày dương lịch; ngày làm việc không gồm thứ Bảy, Chủ nhật, ngày lễ, tết."],
  ["Hồ sơ hợp đồng gồm hợp đồng này, phụ lục và các tài liệu kèm theo.", "Khi có mâu thuẫn, trừ thỏa thuận khác, thông tin tại Điều kiện cụ thể được ưu tiên hơn Điều kiện chung."],
  ["Mỗi bên chỉ sử dụng tài liệu, thông tin của bên kia cho việc thực hiện hợp đồng và giữ bí mật các tài liệu, thông tin đó.", "Bên cung cấp tài liệu bảo đảm không xâm phạm quyền sở hữu trí tuệ của bên thứ ba."],
  ["Mọi đề nghị, yêu cầu, chấp thuận phải bằng văn bản giấy hoặc thông điệp dữ liệu.", "Thông báo gửi đến địa chỉ ghi tại Phần 1 và có hiệu lực khi bên nhận nhận được; bên thay đổi thông tin phải báo trước cho bên kia."],
  ["Hợp đồng chịu sự điều chỉnh của pháp luật Việt Nam.", "Ngôn ngữ sử dụng trong hợp đồng là tiếng Việt."],
  ["Nội dung, khối lượng công việc và sản phẩm theo Điều kiện cụ thể."],
  ["Sản phẩm bàn giao đúng số lượng, chất lượng theo Điều kiện cụ thể và quy chuẩn, tiêu chuẩn áp dụng.", "Bên nhận thầu sửa chữa sai sót do lỗi của mình bằng chi phí của mình."],
  ["Thời gian và tiến độ thực hiện theo Điều kiện cụ thể.", "Thời gian được điều chỉnh khi chậm trễ do Bên giao thầu hoặc có sự kiện bất khả kháng."],
  ["Giá hợp đồng, tạm ứng và thanh toán theo Điều kiện cụ thể."],
  ["Hai bên nghiệm thu sản phẩm bằng biên bản; sản phẩm không đạt phải được sửa chữa và nghiệm thu lại.", "Việc nghiệm thu không miễn trách nhiệm của Bên nhận thầu đối với sai sót do mình gây ra."],
  ["Bên nhận thầu được yêu cầu thanh toán đúng hạn và được cung cấp điều kiện thực hiện công việc.", "Bên nhận thầu thực hiện công việc đúng chất lượng, tiến độ đã thỏa thuận."],
  ["Bên giao thầu được kiểm tra việc thực hiện công việc và từ chối nghiệm thu sản phẩm không đạt.", "Bên giao thầu cung cấp thông tin, điều kiện cần thiết và thanh toán đúng hạn."],
  ["Tranh chấp được giải quyết trước hết bằng thương lượng, hòa giải; không thành thì đưa ra Tòa án hoặc trọng tài theo thỏa thuận."],
  ["Bên gặp sự kiện bất khả kháng thông báo cho bên kia và được miễn trách nhiệm đối với phần nghĩa vụ bị ảnh hưởng, trừ nghĩa vụ thanh toán tiền."],
  ["Việc sử dụng nhà thầu phụ phải được Bên giao thầu chấp thuận bằng văn bản; Bên nhận thầu chịu trách nhiệm về phần việc của nhà thầu phụ."],
  ["Bên nhận thầu bố trí nhân lực đủ năng lực, chứng chỉ phù hợp công việc.", "Bên giao thầu được yêu cầu thay người không đáp ứng yêu cầu; Bên nhận thầu cử người thay thế."],
  ["Mọi sửa đổi hợp đồng phải được hai bên thống nhất bằng phụ lục trước khi thực hiện."],
  ["Việc tạm dừng, chấm dứt hợp đồng phải được thông báo bằng văn bản, nêu rõ lý do và căn cứ."],
  ["Sau khi sản phẩm được nghiệm thu, hai bên quyết toán và thanh lý hợp đồng bằng văn bản."],
  ["Bên vi phạm chịu phạt theo thỏa thuận tại Điều kiện cụ thể và bồi thường thiệt hại thực tế."],
  ["Hai bên cam kết thực hiện đúng hợp đồng.", "Phụ lục là bộ phận không tách rời của hợp đồng."],
];

/** Điều khoản của từng mẫu thuộc điều số mấy trong khung chung. Thiếu tên nào thì báo lỗi ngay khi nạp. */
const ARTICLE_OF: Record<number, string[]> = {
  1: ["GIẢI THÍCH TỪ NGỮ"],
  2: ["HỒ SƠ HỢP ĐỒNG VÀ THỨ TỰ ƯU TIÊN"],
  3: ["QUY ĐỊNH CHUNG", "QUYỀN ĐỐI VỚI HỒ SƠ THIẾT KẾ"],
  4: ["THÔNG BÁO"],
  5: ["LUẬT VÀ NGÔN NGỮ"],
  6: [
    "NỘI DUNG VÀ KHỐI LƯỢNG CÔNG VIỆC", "ĐỐI TƯỢNG HỢP ĐỒNG", "ĐỐI TƯỢNG VÀ QUAN HỆ VỚI HỢP ĐỒNG THẦU CHÍNH",
    "ĐỐI TƯỢNG VÀ YÊU CẦU THIẾT KẾ", "ĐỐI TƯỢNG VÀ NỘI DUNG GIÁM SÁT", "PHẠM VI CÔNG VIỆC", "HÀNG HÓA VÀ CHẤT LƯỢNG",
  ],
  7: [
    "CHẤT LƯỢNG VÀ NGHIỆM THU", "CHẤT LƯỢNG, TIẾN ĐỘ VÀ NGHIỆM THU", "YÊU CẦU ĐỐI VỚI CÔNG VIỆC VÀ SẢN PHẨM",
    "BẢO HÀNH", "BẢO HIỂM VÀ BẢO HÀNH", "BẢO HIỂM", "TRÁCH NHIỆM ĐỐI VỚI SAI SÓT", "TRÁCH NHIỆM VỀ KHUYẾT TẬT",
  ],
  8: ["THỜI GIAN VÀ TIẾN ĐỘ", "TIẾN ĐỘ VÀ THANH TOÁN"],
  9: [
    "GIÁ HỢP ĐỒNG, TẠM ỨNG VÀ THANH TOÁN", "GIÁ, TẠM ỨNG, THANH TOÁN VÀ QUYẾT TOÁN", "GIÁ, TẠM ỨNG VÀ THANH TOÁN",
    "GIÁ VÀ THANH TOÁN", "THANH TOÁN", "BẢO ĐẢM THỰC HIỆN VÀ BẢO LÃNH TẠM ỨNG", "BẢO LÃNH THỰC HIỆN HỢP ĐỒNG VÀ TẠM ỨNG",
  ],
  10: [
    "CHẤT LƯỢNG, NGHIỆM THU VÀ BÀN GIAO", "THỬ NGHIỆM VÀ CHẠY THỬ KHI HOÀN THÀNH", "NGHIỆM THU CỦA BÊN A",
    "BÀN GIAO, NGHIỆM THU VÀ CHỈNH SỬA", "GIAO NHẬN VÀ KIỂM TRA",
  ],
  11: [
    "QUYỀN VÀ NGHĨA VỤ CỦA BÊN B", "QUYỀN VÀ TRÁCH NHIỆM CỦA BÊN B", "QUYỀN VÀ NGHĨA VỤ CỦA CÁC BÊN", "TRÁCH NHIỆM CỦA CÁC BÊN",
    "TÍNH ĐỘC LẬP VÀ TRÁCH NHIỆM", "AN TOÀN LAO ĐỘNG, BẢO VỆ MÔI TRƯỜNG VÀ PHÒNG CHÁY CHỮA CHÁY",
    "AN TOÀN LAO ĐỘNG, PHÒNG CHÁY VÀ VỆ SINH MÔI TRƯỜNG", "ĐIỆN, NƯỚC VÀ AN NINH CÔNG TRƯỜNG",
  ],
  12: [
    "QUYỀN VÀ NGHĨA VỤ CỦA BÊN A", "QUYỀN VÀ TRÁCH NHIỆM CỦA BÊN A", "TƯ VẤN QUẢN LÝ DỰ ÁN (NẾU CÓ)",
    "TƯ VẤN GIÁM SÁT THI CÔNG (NẾU CÓ)", "TƯ VẤN CỦA BÊN A (NẾU CÓ)",
  ],
  13: ["KHIẾU NẠI VÀ GIẢI QUYẾT TRANH CHẤP", "GIẢI QUYẾT TRANH CHẤP"],
  14: ["RỦI RO, BẤT KHẢ KHÁNG VÀ HOÀN CẢNH THAY ĐỔI CƠ BẢN", "SỰ KIỆN BẤT KHẢ KHÁNG", "CHUYỂN QUYỀN SỞ HỮU VÀ RỦI RO"],
  15: ["NHÀ THẦU PHỤ"],
  16: ["NHÂN SỰ VÀ BÁO CÁO"],
  17: ["SỬA ĐỔI HỢP ĐỒNG", "THAY ĐỔI, PHÁT SINH VÀ SỬA ĐỔI HỢP ĐỒNG"],
  18: ["TẠM DỪNG HỢP ĐỒNG", "CHẤM DỨT HỢP ĐỒNG", "TẠM DỪNG VÀ CHẤM DỨT HỢP ĐỒNG", "TẠM DỪNG VÀ CHẤM DỨT BỞI BÊN A", "TẠM DỪNG VÀ CHẤM DỨT BỞI BÊN B"],
  19: ["QUYẾT TOÁN VÀ THANH LÝ"],
  20: [
    "THƯỞNG VÀ PHẠT VI PHẠM", "THƯỞNG, PHẠT, BỒI THƯỜNG VÀ GIỚI HẠN TRÁCH NHIỆM", "PHẠT VI PHẠM VÀ BỒI THƯỜNG THIỆT HẠI",
    "SỰ KIỆN BỒI THƯỜNG",
  ],
  21: ["HIỆU LỰC HỢP ĐỒNG", "ĐIỀU KHOẢN CHUNG", "GIAO KẾT ĐIỆN TỬ VÀ HIỆU LỰC"],
};

/** Ô cần điền nằm ở điều nào của Điều kiện cụ thể; ô người dùng tự thêm vào Điều 6. */
const FIELD_ARTICLE: Record<string, number> = {
  thong_so_ky_thuat: 7, chi_tieu_cong_nang: 7, bao_hanh_cong_trinh: 7, bao_hanh_thiet_bi: 7, thoi_gian_bao_hanh: 7,
  ngay_hieu_luc: 8, thoi_han_hop_dong: 8, dia_diem_ban_giao: 8,
  loai_gia_hop_dong: 9, gia_tri_hop_dong: 9, co_cau_gia: 9, bao_dam_thuc_hien: 9, ty_le_tam_ung: 9, cac_dot_thanh_toan: 9,
  so_ngay_thanh_toan: 9, ty_le_giu_lai_bao_hanh: 9, phuong_thuc_thanh_toan: 9,
  so_ngay_phe_duyet: 10,
  dao_tao_chuyen_giao: 11,
  giai_quyet_tranh_chap: 13,
  nha_thau_phu: 15,
  nhan_su_giam_sat: 16,
  muc_thuong: 20, muc_phat_vi_pham: 20, gioi_han_trach_nhiem: 20,
  dia_diem_giao_ket: 21,
};
const articleOfField = (key: string) => FIELD_ARTICLE[key] ?? 6;

const sentenceCase = (title: string) =>
  (title.charAt(0) + title.slice(1).toLowerCase()).replace(/bên ([ab])(?![\p{L}])/gu, (_, side: string) => `Bên ${side.toUpperCase()}`);

/** Câu chữ cũ trỏ tới "Mục I, II, III" đổi sang tên phần mới. */
const toPartWording = (line: string) => line.replace(/Mục I, Mục II/g, "Phần 1").replace(/Mục III/g, "Điều kiện cụ thể");

/** Gom điều khoản của một mẫu vào khung 21 điều; điều gom từ nhiều nguồn thì mỗi nguồn thành một khoản có mục con. */
function toStandardClauses(templateId: string, clauses: TemplateClauseItem[]): TemplateClauseItem[] {
  const buckets: { title: string; lines: string[] }[][] = STANDARD_ARTICLES.map(() => []);
  for (const clause of clauses) {
    const title = clause.title.replace(/^ĐIỀU\s+\d+\.\s*/i, "");
    const slot = Object.entries(ARTICLE_OF).find(([, titles]) => titles.includes(title))?.[0];
    if (!slot) throw new Error(`${templateId}: chưa xếp điều "${title}" vào khung chung`);
    buckets[Number(slot) - 1].push({ title, lines: clause.body.split("\n").map(toPartWording) });
  }
  return numbered(
    STANDARD_ARTICLES.map((title, i): [string, string[]] => {
      const sources = buckets[i];
      if (sources.length === 0) return [title, ARTICLE_DEFAULTS[i]];
      if (sources.length === 1) return [title, sources[0].lines];
      return [title, sources.flatMap((s) => [sentenceCase(s.title), ...s.lines.map((line) => `> ${line}`)])];
    }),
  );
}

function toStandardContract(t: ContractBlueprint): ContractBlueprint {
  if (!isContractDocument(t.name)) return t;
  const transaction = t.fields.filter((f) => f.section === "transaction");
  const set = (key: string, label: string) => {
    const found = transaction.findIndex((f) => f.key === key);
    const field: TemplateFieldItem = { key, label, section: "transaction" };
    if (found >= 0) transaction[found] = field;
    else transaction.unshift(field);
  };
  // Nhà ở riêng lẻ và mua bán vật tư không đấu thầu nên không có tên gói thầu.
  if (t.id !== "xd-nha-o" && t.id !== "xd-vat-lieu") {
    set("ten_cong_trinh", "Tên dự án, công trình (kèm mã định danh nếu có)");
    set("ten_goi_thau", "Số, tên gói thầu");
  }
  set("dia_diem_giao_ket", "Địa danh ký hợp đồng (ghi trên bìa)");
  transaction.sort((a, b) => articleOfField(a.key) - articleOfField(b.key));
  return {
    ...t,
    fields: [...t.fields.filter((f) => f.section !== "transaction"), ...transaction],
    clauses: toStandardClauses(t.id, t.clauses),
  };
}

REFERENCE_TEMPLATES.splice(0, REFERENCE_TEMPLATES.length, ...REFERENCE_TEMPLATES.map(toStandardContract));

// ---- Liên danh bên nhận thầu ----

export const MAX_CONSORTIUM_MEMBERS = 10;

/** Chỉ bên nhận thầu mới có thể là liên danh (không áp dụng cho chủ nhà hay bên mua). */
export const canBeConsortium = (partyBTitle: string) => /NHẬN THẦU|NHÀ THẦU|TƯ VẤN/i.test(partyBTitle);

const CONSORTIUM_HEAD: [string, string][] = [
  ["ten_lien_danh_ben_b", "Tên liên danh"],
  ["thoa_thuan_ben_b", "Thỏa thuận liên danh (số, ngày)"],
];
const SHARE_KEY = "phan_viec_ben_b";

/** Số thứ tự thành viên của một ô Bên B: 1 là thành viên đứng đầu. */
export const memberOfKey = (key: string) => Number(key.match(/_ben_b(\d+)$/)?.[1] ?? 1);

export const isConsortiumKey = (key: string) =>
  key === SHARE_KEY || CONSORTIUM_HEAD.some(([k]) => k === key) || /_ben_b\d+$/.test(key);

export function consortiumSize(fields: TemplateFieldItem[]): number {
  if (!fields.some((f) => f.key === CONSORTIUM_HEAD[0][0])) return 0;
  return Math.max(...fields.filter((f) => f.section === "partyB").map((f) => memberOfKey(f.key)));
}

/** Các ô phải thêm vào mẫu để bên nhận thầu thành liên danh gồm `size` công ty (thành viên 2 trở đi ghi như thành viên đứng đầu). */
export function consortiumFields(fields: TemplateFieldItem[], size: number): TemplateFieldItem[] {
  if (size < 2) return [];
  const lead: TemplateFieldItem[] = [
    ...fields.filter((f) => f.section === "partyB" && !isConsortiumKey(f.key)),
    { key: SHARE_KEY, label: "Phần việc, tỷ lệ đảm nhận", section: "partyB" },
  ];
  const added: TemplateFieldItem[] = [
    ...CONSORTIUM_HEAD.map(([key, label]): TemplateFieldItem => ({ key, label, section: "partyB" })),
    lead[lead.length - 1],
  ];
  for (let n = 2; n <= Math.min(size, MAX_CONSORTIUM_MEMBERS); n++) {
    added.push(...lead.map((f) => ({ ...f, key: `${f.key}${n}`, label: `${f.label.replace(/ Bên B$| \(Bên B\)$/, "")} (thành viên ${n})` })));
  }
  return added;
}

/** Trường nội dung dài: nhập bằng ô nhiều dòng, in thành từng dòng dưới nhãn. */
export const LONG_TEXT_FIELDS: ReadonlySet<string> = new Set([
  "pham_vi_cong_viec",
  "cac_dot_thanh_toan",
  "ho_so_ban_giao",
  "nhan_su_giam_sat",
  "noi_dung_dieu_chinh",
  "khoi_luong_nghiem_thu",
  "ket_qua_nghiem_thu",
  "nhiem_vu_du_an",
  "danh_muc_thiet_bi",
  "co_cau_gia",
  "chi_tieu_cong_nang",
  "yeu_cau_san_pham",
]);

/** Các hình thức giá theo khoản 2 Điều 82 Luật Xây dựng 2025. */
export const CONTRACT_PRICE_TYPES = [
  "Trọn gói",
  "Đơn giá cố định",
  "Đơn giá điều chỉnh",
  "Theo thời gian",
  "Chi phí cộng phí",
  "Theo kết quả đầu ra",
  "Theo tỷ lệ phần trăm",
  "Hỗn hợp",
  "Hình thức giá khác",
];

const COVER_START = "[BÌA]";
const COVER_END = "[HẾT BÌA]";
const COVER_DATE = "[NGÀY] ";
const COVER_NUMBER = "[SỐ]";
const CONSORTIUM_SUFFIX = " (LIÊN DANH)";
const PARTS = ["THÔNG TIN GIAO DỊCH", "CÁC CĂN CỨ GIAO KẾT HỢP ĐỒNG", "ĐIỀU KIỆN CHUNG CỦA HỢP ĐỒNG", "ĐIỀU KIỆN CỤ THỂ CỦA HỢP ĐỒNG"];

// Dòng đánh dấu khối chữ ký liên danh; backend đọc để dựng ô ký, không in ra như chữ thường.
const SIGN_EACH = "[CHỮ KÝ] RIÊNG";
const SIGN_JOINT = "[CHỮ KÝ] CHUNG";
const SIGN_NAME = "[LIÊN DANH] ";
const SIGN_MEMBER = "[THÀNH VIÊN] ";
const isSignatureMarker = (line: string) =>
  line === SIGN_EACH || line === SIGN_JOINT || line.startsWith(SIGN_NAME) || line.startsWith(SIGN_MEMBER);

/** Số công ty tối đa khi mỗi công ty ký riêng: hệ thống cho 6 người ký, gồm cả Bên A. */
export const MAX_SEPARATE_SIGNERS = 5;

/** Khối chữ ký liên danh ghi trong nội dung; hợp đồng hai bên trả về null. */
export function consortiumSignature(content: string): { joint: boolean; name: string; members: string[] } | null {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const name = lines.find((l) => l.startsWith(SIGN_NAME));
  if (name === undefined) return null;
  return {
    joint: lines.includes(SIGN_JOINT),
    name: name.slice(SIGN_NAME.length),
    members: lines.filter((l) => l.startsWith(SIGN_MEMBER)).map((l) => l.slice(SIGN_MEMBER.length)),
  };
}

/** Tách trang bìa khỏi phần thân; mẫu không có bìa trả về cover = null. */
export function splitCover(content: string): { cover: string[] | null; body: string } {
  const lines = content.replace(/\r\n/g, "\n").split("\n").filter((l) => !isSignatureMarker(l));
  const start = lines.indexOf(COVER_START);
  const end = lines.indexOf(COVER_END);
  // Dòng "[KHUNG] …" chỉ để mở lại khung tự dựng, không thuộc nội dung hợp đồng.
  if (start < 0 || end < start) return { cover: null, body: lines.filter((l) => !l.startsWith("[KHUNG]")).join("\n") };
  return { cover: lines.slice(start + 1, end), body: lines.slice(end + 1).join("\n").trim() };
}

/** Một dòng bìa như sẽ in ra: chèn ngày lập và chỗ cấp số hợp đồng (PDF do backend điền). */
export function coverLineText(line: string, today: Date): { text: string; kind: "date" | "number" | "text" } {
  if (line.startsWith(COVER_DATE)) {
    return {
      text: `${line.slice(COVER_DATE.length)}, ngày ${today.getDate()} tháng ${today.getMonth() + 1} năm ${today.getFullYear()}`,
      kind: "date",
    };
  }
  if (line === COVER_NUMBER) return { text: "Số: (hệ thống cấp khi tạo hợp đồng)", kind: "number" };
  return { text: line, kind: "text" };
}

/** Kiểu trình bày của một dòng thân hợp đồng, dùng chung cho các bản xem trước. */
export function contractLineKind(line: string): "part" | "heading" | "sub" | "text" {
  const t = line.trim();
  if (/^PHẦN\s+\d/.test(t)) return "part";
  if (/^(ĐIỀU\s+\d+|I+\.)/i.test(t) || /^[12]\.\s+[^a-zà-ỹ{]+$/.test(t)) return "heading";
  if (/^(\d+\.){3,}\s/.test(t)) return "sub";
  return "text";
}

/** Đánh số nội dung một điều: dòng thường là khoản n.k, dòng bắt đầu bằng "> " là mục con n.k.j. */
function numberClauseBody(article: number, body: string): string[] {
  let k = 0;
  let j = 0;
  return body
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      if (line.startsWith("> ") && k > 0) return `${article}.${k}.${++j}. ${line.slice(2)}`;
      k++;
      j = 0;
      return `${article}.${k}. ${line.replace(/^> /, "")}`;
    });
}

interface BlueprintInput {
  name: string;
  legalBasis?: string[];
  partyATitle: string;
  partyBTitle: string;
  fields: TemplateFieldItem[];
  clauses: TemplateClauseItem[];
  /** Liên danh ký chung (công ty đứng đầu ký thay); mặc định mỗi công ty ký riêng. */
  jointSignature?: boolean;
}

/**
 * Dựng văn bản hợp đồng từ cấu trúc mẫu. Hợp đồng: bìa và 4 phần; phụ lục, biên bản: bố cục ngắn.
 * Cả hai đều đánh số nhiều cấp, không dùng gạch đầu dòng.
 */
export function buildFormattedContractFromBlueprint(bp: BlueprintInput): string {
  // Cập nhật từ điển nhãn để màn hình Soạn hợp đồng hiển thị đúng tên tiếng Việt người dùng vừa đặt
  for (const f of bp.fields) {
    VARIABLE_LABELS[f.key] = f.label;
  }

  const partyA = bp.fields.filter((f) => f.section === "partyA");
  const partyB = bp.fields.filter((f) => f.section === "partyB");
  const transaction = bp.fields.filter((f) => f.section === "transaction");
  const basis = (bp.legalBasis ?? []).map((b) => b.trim()).filter(Boolean);
  const title = (bp.name || "HỢP ĐỒNG GIAO DỊCH").trim().toUpperCase();
  const list = (prefix: string, fields: TemplateFieldItem[]) => fields.map((f, i) => `${prefix}.${i + 1}. ${f.label}: {{${f.key}}}`);
  const clauseLines = (clause: TemplateClauseItem, article: number) => [
    ...(clause.title.trim() ? [clause.title.trim().toUpperCase()] : []),
    ...numberClauseBody(article, clause.body),
    "",
  ];
  const lines: string[] = ["CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", "Độc lập - Tự do - Hạnh phúc", ""];

  if (!isContractDocument(bp.name)) {
    lines.push(title, "");
    if (basis.length > 0) {
      basis.forEach((b, i) => lines.push(`Căn cứ ${b}${i === basis.length - 1 ? "." : ";"}`));
      lines.push("");
    }
    const sections: [string, string, TemplateFieldItem[]][] = [
      ["I", bp.partyATitle, partyA],
      ["II", bp.partyBTitle, partyB],
      ["III", "THÔNG TIN GIAO DỊCH & ĐỐI TƯỢNG HỢP ĐỒNG", transaction],
    ];
    for (const [roman, heading, fields] of sections) {
      if (fields.length === 0) continue;
      lines.push(`${roman}. ${heading.trim().toUpperCase()}:`);
      fields.forEach((f, i) => lines.push(`${i + 1}. ${f.label}: {{${f.key}}}`));
      lines.push("");
    }
    lines.push("Sau khi bàn bạc, hai bên thống nhất ký kết với các điều khoản cụ thể sau đây:", "");
    bp.clauses.forEach((c, i) => lines.push(...clauseLines(c, i + 1)));
    return lines.join("\n").trim();
  }

  const has = (key: string) => bp.fields.some((f) => f.key === key);
  const members = consortiumSize(bp.fields);
  const memberFields = (n: number) =>
    partyB.filter((f) => memberOfKey(f.key) === n && !CONSORTIUM_HEAD.some(([k]) => k === f.key));

  // Bìa
  lines.push(COVER_START);
  if (has("dia_diem_giao_ket")) lines.push(`${COVER_DATE}{{dia_diem_giao_ket}}`);
  lines.push(title, COVER_NUMBER);
  if (has("ten_goi_thau")) lines.push("Gói thầu: {{ten_goi_thau}}");
  if (has("ten_cong_trinh")) lines.push("Thuộc dự án/công trình: {{ten_cong_trinh}}");
  if (has("ten_ben_a") && has("ten_ben_b")) {
    lines.push("GIỮA", "{{ten_ben_a}}", "VÀ");
    if (members === 0) lines.push("{{ten_ben_b}}");
    else {
      lines.push("LIÊN DANH {{ten_lien_danh_ben_b}} GỒM:", "{{ten_ben_b}} (thành viên đứng đầu liên danh)");
      for (let n = 2; n <= members; n++) if (has(`ten_ben_b${n}`)) lines.push(`{{ten_ben_b${n}}}`);
    }
  }
  lines.push(COVER_END, "");

  // Phần 1
  lines.push(`PHẦN 1. ${PARTS[0]}`, `1. ${bp.partyATitle.trim().toUpperCase()}`, ...list("1", partyA));
  lines.push(`2. ${bp.partyBTitle.trim().toUpperCase()}${members ? CONSORTIUM_SUFFIX : ""}`);
  if (members === 0) lines.push(...list("2", partyB));
  else {
    const head = partyB.filter((f) => CONSORTIUM_HEAD.some(([k]) => k === f.key));
    lines.push(...list("2", head));
    let item = head.length;
    for (let n = 1; n <= members; n++) {
      const fields = memberFields(n);
      if (fields.length === 0) continue;
      item++;
      lines.push(`2.${item}. ${n === 1 ? "Thành viên đứng đầu liên danh" : `Thành viên ${n} của liên danh`}`, ...list(`2.${item}`, fields));
    }
  }

  // Phần 2
  lines.push("", `PHẦN 2. ${PARTS[1]}`);
  basis.forEach((b, i) => lines.push(`${i + 1}. Căn cứ ${b}${i === basis.length - 1 ? "." : ";"}`));

  // Phần 3
  lines.push("", `PHẦN 3. ${PARTS[2]}`);
  bp.clauses.forEach((c, i) => lines.push(...clauseLines(c, i + 1)));

  // Phần 4: ô cần điền xếp dưới đúng số điều đang có ở Phần 3
  lines.push(`PHẦN 4. ${PARTS[3]}`);
  const groups = new Map<number, { heading: string; fields: TemplateFieldItem[] }>();
  for (const f of transaction) {
    const article = resolveFieldArticle(f, bp.clauses);
    const matchedClause = bp.clauses[article - 1];
    const standard = STANDARD_ARTICLES[article - 1] ?? "ĐIỀU KHOẢN CỤ THỂ";
    const heading = matchedClause
      ? matchedClause.title.trim().toUpperCase()
      : `ĐIỀU ${article}. ${standard}`;
    const group = groups.get(article) ?? {
      heading,
      fields: [],
    };
    group.fields.push(f);
    groups.set(article, group);
  }
  for (const [article, group] of [...groups].sort((a, b) => a[0] - b[0])) {
    lines.push(group.heading, ...list(String(article), group.fields), "");
  }

  if (members > 0 && has("ten_lien_danh_ben_b")) {
    lines.push(bp.jointSignature ? SIGN_JOINT : SIGN_EACH, `${SIGN_NAME}{{ten_lien_danh_ben_b}}`);
    for (let n = 1; n <= members; n++) {
      const key = n === 1 ? "ten_ben_b" : `ten_ben_b${n}`;
      if (has(key)) lines.push(`${SIGN_MEMBER}{{${key}}}`);
    }
  }

  return lines.join("\n").trim();
}

export function resolveFieldArticle(f: TemplateFieldItem, clauses: TemplateClauseItem[]): number {
  if (f.article && f.article >= 1) {
    return clauses.length > 0 ? Math.min(f.article, clauses.length) : f.article;
  }
  const standard = STANDARD_ARTICLES[articleOfField(f.key) - 1];
  const index = clauses.findIndex((c) => c.title.toUpperCase().endsWith(standard));
  return index >= 0 ? index + 1 : articleOfField(f.key);
}

/**
 * Bóc tách nội dung mẫu hợp đồng bất kỳ (kể cả mẫu cũ) thành cấu trúc Blueprint
 * để người dùng có thể thêm/xóa trường thông tin theo đúng mục mà không cần đụng tới {{...}}.
 */
export function parseTemplateIntoBlueprint(name: string, rawContent: string): {
  legalBasis: string[];
  partyATitle: string;
  partyBTitle: string;
  fields: TemplateFieldItem[];
  clauses: TemplateClauseItem[];
  jointSignature?: boolean;
} {
  const { cover, body } = splitCover(rawContent);
  const outline = cover !== null;
  // Ô chỉ in lại trên bìa không quyết định thứ tự ô, nên đọc thứ tự từ phần thân trước.
  const vars = [...new Set([...detectVariables(body), ...detectVariables(rawContent)])];
  const labelMap: Record<string, string> = { ...VARIABLE_LABELS };
  const lines = body.split(/\r?\n/);

  // Trích xuất nhãn thực tế từ các dòng "1.1. Nhãn: {{key}}" (mẫu cũ: "- Nhãn: {{key}}")
  for (const line of lines) {
    const m = line.match(/^\s*(?:[-•]|(?:\d+\.)+)?\s*([^:\n]+?)\s*:\s*\{\{([a-zA-Z0-9_]+)\}\}/);
    if (m) {
      const extractedLabel = m[1].trim();
      const varKey = m[2].trim();
      if (extractedLabel) {
        labelMap[varKey] = extractedLabel;
        VARIABLE_LABELS[varKey] = extractedLabel;
      }
    }
  }

  const fields: TemplateFieldItem[] = vars.map((key) => {
    const label = labelMap[key] ?? key.replace(/_/g, " ");
    let section: FieldSection = "transaction";
    if (key.includes("ben_a")) {
      section = "partyA";
    } else if (key.includes("ben_b") || key.includes("nhan_vien") || key.includes("doi_tac")) {
      section = "partyB";
    }
    return { key, label, section };
  });

  // Trích xuất Căn cứ, tiêu đề hai bên và các điều khoản ĐIỀU 1, ĐIỀU 2...
  const legalBasis: string[] = [];
  let partyATitle = "ĐẠI DIỆN BÊN A";
  let partyBTitle = "ĐẠI DIỆN BÊN B";
  const clauses: TemplateClauseItem[] = [];
  let currentClause: TemplateClauseItem | null = null;
  let seenSection = false;
  let part = 0;
  let currentPart4Article = 0;
  const part4ArticleMap: Record<string, number> = {};

  for (const line of lines) {
    const trimmed = line.trim();
    const partHeading = outline ? trimmed.match(/^PHẦN\s+([1-4])\./) : null;
    if (partHeading) {
      part = Number(partHeading[1]);
      continue;
    }
    if (outline && part === 1) {
      const party = trimmed.match(/^([12])\.\s+([^{:]+)$/);
      if (party?.[1] === "1") partyATitle = party[2];
      if (party?.[1] === "2") partyBTitle = party[2].replace(CONSORTIUM_SUFFIX, "");
      continue;
    }
    if (outline && part === 4) {
      const artMatch = trimmed.match(/^ĐIỀU\s+(\d+)/i);
      if (artMatch) {
        currentPart4Article = Number(artMatch[1]);
      } else if (currentPart4Article > 0) {
        const varMatch = trimmed.match(/\{\{([a-zA-Z0-9_]+)\}\}/);
        if (varMatch) {
          part4ArticleMap[varMatch[1]] = currentPart4Article;
        }
      }
      continue;
    }

    const sectionA = outline ? null : trimmed.match(/^I\.\s+(.+?):?$/);
    const sectionB = outline ? null : trimmed.match(/^II\.\s+(.+?):?$/);
    const basisLine = trimmed.match(/^(?:\d+\.\s+)?Căn cứ\s+(.*)$/i);
    if (sectionA) {
      partyATitle = sectionA[1];
      seenSection = true;
    } else if (sectionB) {
      partyBTitle = sectionB[1];
      seenSection = true;
    } else if (basisLine && (outline ? part === 2 : !seenSection)) {
      legalBasis.push(basisLine[1].replace(/[;.]\s*$/, ""));
    } else if (/^ĐIỀU\s+\d+/i.test(trimmed) && (!outline || part === 3)) {
      seenSection = true;
      if (currentClause) clauses.push(currentClause);
      currentClause = { title: trimmed, body: "" };
    } else if (currentClause && trimmed && !trimmed.includes("{{")) {
      // Bỏ số khoản tự đánh; mục con (3 cấp số) giữ dấu "> " để đánh số lại đúng cấp.
      const text = trimmed.replace(/^(\d+\.){3,}\s+/, "> ").replace(/^(\d+\.){2}\s+/, "");
      currentClause.body = currentClause.body ? `${currentClause.body}\n${text}` : text;
    }
  }
  if (currentClause) clauses.push(currentClause);

  for (const f of fields) {
    if (f.section === "transaction" && part4ArticleMap[f.key]) {
      f.article = part4ArticleMap[f.key];
    }
  }

  if (clauses.length === 0) {
    clauses.push(
      {
        title: "ĐIỀU 1. NỘI DUNG VÀ THỰC HIỆN HỢP ĐỒNG",
        body: "Hai bên cam kết thực hiện đầy đủ các nội dung và thông tin giao dịch đã thỏa thuận ở trên.",
      },
      {
        title: "ĐIỀU 2. GIAO KẾT ĐIỆN TỬ VÀ HIỆU LỰC",
        body: ESIGN[1].join("\n"),
      },
    );
  }

  return {
    legalBasis,
    partyATitle,
    partyBTitle,
    fields,
    clauses,
    ...(consortiumSignature(rawContent)?.joint ? { jointSignature: true } : {}),
  };
}

/**
 * Nếu người dùng có mẫu cũ chỉ chứa các biến nối liền nhau, tự động dàn trang chuẩn.
 */
export function normalizeTemplateStructure(rawContent: string, templateTitle?: string): string {
  const trimmed = rawContent.trim();
  if (!trimmed) return "";

  const withoutVars = trimmed.replace(/\{\{[a-zA-Z0-9_]+\}\}/g, "").trim();
  if (withoutVars.length < 15) {
    const bp = parseTemplateIntoBlueprint(templateTitle || "HỢP ĐỒNG GIAO DỊCH", trimmed);
    return buildFormattedContractFromBlueprint({
      name: templateTitle || "HỢP ĐỒNG GIAO DỊCH",
      ...bp,
    });
  }

  return rawContent;
}
