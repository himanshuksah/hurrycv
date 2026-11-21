import { createOpenAI } from "@ai-sdk/openai";
import { Output, streamText } from "ai";
import { z } from "zod";

import { readDocument, type CVDocument } from "@/lib/cv-data";
import { readResumeImportConfidence, type ResumeImportConfidence } from "@/lib/resume-import-data";
import { createLovableAiGatewayRunIdFetch } from "./run-id.server";

const text = (maximum: number) => z.string().max(maximum);
const entry = <T extends z.ZodRawShape>(shape: T) => z.array(z.object({ id: text(80), ...shape }).strict()).max(40);

const parserSchema = z.object({
  document: z.object({
    personal: z.object({ fullName: text(160), headline: text(180), email: text(200), phone: text(80), location: text(160), portfolio: text(300), linkedIn: text(300), website: text(300), dateOfBirth: text(50), nationality: text(100), workAuthorization: text(160), photoPath: z.literal("") }).strict(),
    summary: text(4000),
    experience: entry({ role: text(160), company: text(160), start: text(50), end: text(50), details: text(4000) }),
    education: entry({ school: text(180), qualification: text(180), start: text(50), end: text(50), details: text(2000) }),
    skills: z.array(text(80)).max(40),
    projects: entry({ name: text(160), details: text(3000), link: text(300) }),
    certifications: entry({ name: text(160), issuer: text(160), year: text(20) }),
    languages: entry({ name: text(80), level: text(80) }),
    awards: entry({ title: text(180), issuer: text(160), year: text(20), details: text(1200) }),
    volunteering: entry({ role: text(160), organization: text(160), start: text(50), end: text(50), details: text(2400) }),
    publications: entry({ title: text(200), publisher: text(160), year: text(20), link: text(300) }),
    references: entry({ name: text(160), role: text(160), company: text(160), contact: text(200) }),
    interests: z.array(text(80)).max(40),
    customSections: entry({ title: text(120), entries: z.array(text(1200)).max(20) }),
  }).strict(),
  confidence: z.object({ personal: z.number().min(0).max(100), summary: z.number().min(0).max(100), experience: z.number().min(0).max(100), education: z.number().min(0).max(100), skills: z.number().min(0).max(100), projects: z.number().min(0).max(100), certifications: z.number().min(0).max(100), languages: z.number().min(0).max(100), awards: z.number().min(0).max(100), volunteering: z.number().min(0).max(100), publications: z.number().min(0).max(100), references: z.number().min(0).max(100), interests: z.number().min(0).max(100), customSections: z.number().min(0).max(100) }).strict(),
}).strict();

export type ParsedResumeImport = { document: CVDocument; confidence: ResumeImportConfidence };

export async function parseResumeContent(input: { fileName: string; text: string; images: string[]; usedOCR: boolean }): Promise<ParsedResumeImport> {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new Error("Resume parsing is not configured yet.");
  const runIdFetch = createLovableAiGatewayRunIdFetch();
  const provider = createOpenAI({ baseURL: "https://ai.gateway.lovable.dev/v1", apiKey, headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" }, fetch: runIdFetch.fetch });
  const images = input.images.map((image) => ({ type: "image" as const, image: new URL(image) }));
  const prompt = `Extract this resume into the supplied JSON schema. The resume may be multi-column; use headings, dates, and context to keep entries in their correct sections. ${input.usedOCR ? "The attached page images are OCR source material; carefully transcribe only readable facts." : ""} Never invent missing facts. Use empty strings or empty arrays when a field is not explicitly present. Do not include a photo path. Score each section 0-100 based on how clearly the source supports it. Resume filename: ${input.fileName}\n\nExtracted text:\n${input.text || "No reliable text was extracted; use the attached page images."}`;
  const result = streamText({
    model: provider.responses("openai/gpt-6.1-sol"),
    instructions: "You are a precise resume parser. Return only factual, editable resume data. Preserve names, dates, contact details, and wording exactly when possible. Do not infer seniority, skills, employers, qualifications, metrics, or dates.",
    messages: [{ role: "user", content: [{ type: "text", text: prompt }, ...images] }],
    output: Output.object({ schema: parserSchema }),
    providerOptions: { openai: { forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", store: false, include: ["reasoning.encrypted_content"] } },
  });
  const output = await result.output;
  if (!output) throw new Error("No resume content could be read from this file.");
  return { document: readDocument(output.document), confidence: readResumeImportConfidence(output.confidence) };
}