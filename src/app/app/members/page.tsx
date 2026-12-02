import { redirect } from "next/navigation";

/** Thành viên đã chuyển vào Cài đặt; giữ đường dẫn cũ cho liên kết trong email và lịch sử trình duyệt. */
export default function MembersPage() {
  redirect("/app/settings?tab=members");
}
