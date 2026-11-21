import type { CVDesign } from "@/lib/cv-data";

export function pdfFilename(title: string): string {
  const cleaned = title
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  return `${cleaned || "hurrycv-cv"}.pdf`;
}

export function printPageSize(pageSize: CVDesign["pageSize"]): "A4" | "Letter" {
  return pageSize === "letter" ? "Letter" : "A4";
}

export function pageSizeLabel(pageSize: CVDesign["pageSize"]): string {
  return pageSize === "letter" ? "US Letter" : "A4";
}