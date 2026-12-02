import * as React from "react";
import { contractLineKind, coverLineText } from "@/lib/contract-format";
import { lineFormat, type Align } from "@/lib/contract-style";

/** Kiểu chữ cho từng loại dòng thân hợp đồng trong bản xem trước (xem contractLineKind). */
export const CONTRACT_LINE_CLASS = {
  part: "text-center font-bold text-[12.5px] text-slate-950 mt-3",
  heading: "font-bold text-[12px] text-slate-950 mt-1.5",
  sub: "pl-5 text-[11.5px] text-slate-800",
  text: "text-[11.5px] text-slate-800",
} as const;

const ALIGN_CLASS: Record<Align, string> = {
  left: "!text-left",
  center: "!text-center",
  right: "!text-right",
  justify: "!text-justify",
};

/** Một dòng thân hợp đồng trong bản xem trước: kiểu theo loại dòng, căn lề, chữ đậm, chữ nghiêng. */
export function ContractLine({ line, renderText }: { line: string; renderText: (text: string) => React.ReactNode }) {
  const { align, runs } = lineFormat(line);
  const kind = contractLineKind(runs.map((r) => r.text).join(""));
  return (
    <p className={`${CONTRACT_LINE_CLASS[kind]} ${align ? ALIGN_CLASS[align] : ""}`}>
      {runs.map((run, i) => (
        <span key={i} className={`${run.bold ? "font-bold" : ""} ${run.italic ? "italic" : ""}`}>
          {renderText(run.text)}
        </span>
      ))}
    </p>
  );
}

/** Khối chữ ký liên danh trong bản xem trước, cùng bố cục với PDF: ký riêng thì hai công ty một hàng. */
export function ConsortiumSignatures({
  signature,
  renderLine,
}: {
  signature: { joint: boolean; name: string; members: string[] };
  renderLine: (text: string, index: number) => React.ReactNode;
}) {
  const cell = (key: number, title: React.ReactNode, note?: React.ReactNode) => (
    <div key={key}>
      <p className="font-bold uppercase text-slate-950">{title}</p>
      {note && <p className="text-[10px] text-slate-500">{note}</p>}
      <p className="text-[10px] italic text-slate-500">(Ký, ghi rõ họ tên)</p>
      <div className="h-16 my-1 rounded-sm border border-dashed border-slate-300" />
    </div>
  );
  const consortium = <>ĐẠI DIỆN BÊN B - LIÊN DANH {renderLine(signature.name, 0)}</>;

  if (signature.joint) {
    return (
      <div className="grid grid-cols-2 gap-4">
        {cell(0, "ĐẠI DIỆN BÊN A")}
        {cell(
          1,
          consortium,
          <>
            Thành viên đứng đầu ký thay liên danh gồm:{" "}
            {signature.members.map((m, i) => (
              <React.Fragment key={i}>
                {i > 0 && "; "}
                {renderLine(m, i)}
              </React.Fragment>
            ))}
          </>,
        )}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      {cell(0, "ĐẠI DIỆN BÊN A")}
      <p className="font-bold uppercase text-slate-950">{consortium}</p>
      <div className="grid grid-cols-2 gap-4">
        {signature.members.map((m, i) =>
          cell(i, <>{i + 1}. {renderLine(m, i)}</>, i === 0 ? "(Thành viên đứng đầu liên danh)" : "(Thành viên liên danh)"),
        )}
      </div>
    </div>
  );
}

/** Trang bìa hợp đồng trong bản xem trước, cùng thứ tự dòng với PDF do backend dựng. */
export function ContractCover({
  lines,
  renderLine,
}: {
  lines: string[];
  renderLine: (text: string, index: number) => React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2.5 py-8 text-center text-[12px] text-slate-900">
      {lines.map((line, i) => {
        const { text, kind } = coverLineText(line, new Date());
        const isTitle = lines[i + 1] === "[SỐ]";
        const isJoin = text === "GIỮA" || text === "VÀ";
        return (
          <p
            key={i}
            className={
              kind === "date"
                ? "self-end italic text-[11px] mb-8"
                : isTitle
                  ? "font-bold uppercase text-[16px] leading-snug"
                  : isJoin
                    ? "font-bold mt-3"
                    : kind === "number"
                      ? "text-[11px] text-slate-500 mb-3"
                      : "font-semibold"
            }
          >
            {renderLine(text, i)}
          </p>
        );
      })}
    </div>
  );
}
