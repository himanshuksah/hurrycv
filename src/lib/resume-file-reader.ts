import mammoth from "mammoth/mammoth.browser";
import * as pdfjs from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

import { resumeFileType } from "@/lib/resume-import-data";

export type ResumeExtraction = { text: string; images: string[]; usedOCR: boolean };

const maxPages = 8;
const maxOCRPages = 3;

async function readPdf(file: File): Promise<ResumeExtraction> {
  pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;
  const document = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const pages = Math.min(document.numPages, maxPages);
  const extracted: string[] = [];
  for (let index = 1; index <= pages; index += 1) {
    const content = await document.getPage(index).then((page) => page.getTextContent());
    extracted.push(content.items.map((item) => "str" in item ? item.str : "").join(" "));
  }
  const text = extracted.join("\n").trim().slice(0, 60_000);
  if (text.length >= 160) return { text, images: [], usedOCR: false };

  const images: string[] = [];
  for (let index = 1; index <= Math.min(document.numPages, maxOCRPages); index += 1) {
    const page = await document.getPage(index);
    const viewport = page.getViewport({ scale: 1.5 });
    const canvas = window.document.createElement("canvas");
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const context = canvas.getContext("2d");
    if (!context) continue;
    await page.render({ canvas, canvasContext: context, viewport }).promise;
    images.push(canvas.toDataURL("image/jpeg", 0.84));
  }
  return { text, images, usedOCR: images.length > 0 };
}

async function readDocx(file: File): Promise<ResumeExtraction> {
  const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
  return { text: result.value.trim().slice(0, 60_000), images: [], usedOCR: false };
}

export async function extractResumeContent(file: File): Promise<ResumeExtraction> {
  const type = resumeFileType(file);
  if (type === "application/pdf") return readPdf(file);
  if (type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") return readDocx(file);
  throw new Error("Choose a PDF or DOCX resume.");
}