import { blankDocument, cvSectionKeys, readDocument, type CVDocument, type CVSectionKey } from "@/lib/cv-data";

export const resumeImportMaxBytes = 10 * 1024 * 1024;
export const resumeImportFileTypes = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"] as const;
export type ResumeImportFileType = typeof resumeImportFileTypes[number];
export type ResumeImportStatus = "uploaded" | "processing" | "ready" | "failed";
export type ResumeImportConfidence = Record<CVSectionKey, number>;

type FileLike = { name: string; size: number; type: string };

export function resumeFileType(file: FileLike): ResumeImportFileType | null {
  if (resumeImportFileTypes.includes(file.type as ResumeImportFileType)) return file.type as ResumeImportFileType;
  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith(".pdf")) return "application/pdf";
  if (lowerName.endsWith(".docx")) return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  return null;
}

export function validateResumeFile(file: FileLike): string | null {
  if (!resumeFileType(file)) return "Choose a PDF or DOCX resume.";
  if (file.size <= 0) return "Choose a resume file with content.";
  if (file.size > resumeImportMaxBytes) return "Choose a resume smaller than 10 MB.";
  return null;
}

const confidence = (value: unknown): number => typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : 0;

export function readResumeImportConfidence(value: unknown): ResumeImportConfidence {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
  return Object.fromEntries(cvSectionKeys.map((section) => [section, confidence(source[section])])) as ResumeImportConfidence;
}

export function confidenceLabel(value: number): "High confidence" | "Review recommended" | "Low confidence" {
  if (value >= 80) return "High confidence";
  if (value >= 50) return "Review recommended";
  return "Low confidence";
}

export function hasImportedSection(document: CVDocument, section: CVSectionKey): boolean {
  if (section === "personal") return Object.values(document.personal).some((value) => value.trim().length > 0);
  if (section === "summary") return Boolean(document.summary.trim());
  if (section === "skills" || section === "interests") return document[section].length > 0;
  return document[section].length > 0;
}

function copiedEntries<T extends { id: string }>(section: string, currentLength: number, entries: T[]): T[] {
  return entries.map((entry, index) => ({ ...entry, id: `${section}-import-${currentLength + index + 1}` }));
}

function combinedSkills(existing: string[], incoming: string[]): string[] {
  const known = new Set(existing.map((item) => item.trim().toLocaleLowerCase()));
  return [...existing, ...incoming.filter((item) => {
    const key = item.trim().toLocaleLowerCase();
    if (!key || known.has(key)) return false;
    known.add(key);
    return true;
  })];
}

export function mergeImportedSections(current: CVDocument, incomingValue: unknown, selected: CVSectionKey[]): CVDocument {
  const incoming = readDocument(incomingValue);
  const allowed = new Set(selected);
  const next: CVDocument = { ...current, design: current.design };
  if (allowed.has("personal")) next.personal = incoming.personal;
  if (allowed.has("summary")) next.summary = incoming.summary;
  if (allowed.has("experience")) next.experience = [...current.experience, ...copiedEntries("experience", current.experience.length, incoming.experience)];
  if (allowed.has("education")) next.education = [...current.education, ...copiedEntries("education", current.education.length, incoming.education)];
  if (allowed.has("skills")) next.skills = combinedSkills(current.skills, incoming.skills);
  if (allowed.has("projects")) next.projects = [...current.projects, ...copiedEntries("project", current.projects.length, incoming.projects)];
  if (allowed.has("certifications")) next.certifications = [...current.certifications, ...copiedEntries("certification", current.certifications.length, incoming.certifications)];
  if (allowed.has("languages")) next.languages = [...current.languages, ...copiedEntries("language", current.languages.length, incoming.languages)];
  if (allowed.has("awards")) next.awards = [...current.awards, ...copiedEntries("award", current.awards.length, incoming.awards)];
  if (allowed.has("volunteering")) next.volunteering = [...current.volunteering, ...copiedEntries("volunteer", current.volunteering.length, incoming.volunteering)];
  if (allowed.has("publications")) next.publications = [...current.publications, ...copiedEntries("publication", current.publications.length, incoming.publications)];
  if (allowed.has("references")) next.references = [...current.references, ...copiedEntries("reference", current.references.length, incoming.references)];
  if (allowed.has("interests")) next.interests = combinedSkills(current.interests, incoming.interests);
  if (allowed.has("customSections")) next.customSections = [...current.customSections, ...copiedEntries("custom", current.customSections.length, incoming.customSections)];
  return readDocument(next);
}

export function blankResumeImportConfidence(): ResumeImportConfidence {
  return Object.fromEntries(cvSectionKeys.map((section) => [section, 0])) as ResumeImportConfidence;
}

export function importReviewDocument(value: unknown): CVDocument {
  return readDocument(value ?? blankDocument());
}