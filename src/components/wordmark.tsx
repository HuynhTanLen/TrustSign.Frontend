import Link from "next/link";

/** Biểu trưng TrustSign: con dấu đỏ son kèm tên. Đỏ son chỉ dùng ở đây. */
export function Wordmark({
  href = "/",
  suffix,
  tone = "dark",
}: {
  href?: string;
  suffix?: string;
  tone?: "dark" | "light";
}) {
  const light = tone === "light";
  return (
    <Link href={href} className={`inline-flex items-center gap-2.5 select-none ${light ? "text-white" : "text-fg"}`}>
      <span
        aria-hidden="true"
        className="inline-flex items-center justify-center w-7 h-7 rounded bg-seal text-white text-sm font-bold"
      >
        T
      </span>
      <span className="text-base font-semibold leading-none whitespace-nowrap">TrustSign</span>
      {suffix && (
        <span
          className={`inline-flex items-center h-5 px-1.5 rounded text-[11px] font-medium whitespace-nowrap ${
            light ? "bg-white/15 text-white" : "bg-page text-muted border border-line"
          }`}
        >
          {suffix}
        </span>
      )}
    </Link>
  );
}
