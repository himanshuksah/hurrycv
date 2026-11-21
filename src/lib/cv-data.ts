import type { Json } from "@/integrations/supabase/types";

export type PersonalDetails = {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  portfolio: string;
  linkedIn: string;
};

export type Experience = { id: string; role: string; company: string; start: string; end: string; details: string };
export type Education = { id: string; school: string; qualification: string; start: string; end: string; details: string };
export type Project = { id: string; name: string; details: string; link: string };
export type Certification = { id: string; name: string; issuer: string; year: string };
export type Language = { id: string; name: string; level: string };

export type CVDocument = {
  personal: PersonalDetails;
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: string[];
  projects: Project[];
  certifications: Certification[];
  languages: Language[];
  interests: string[];
};

export type CVSuggestion = { id: string; section: string; title: string; suggestion: string; replacement: string; status: "new" | "applied" | "dismissed" };
export type SuggestionSet = { overview: string; suggestions: CVSuggestion[] };

export const blankDocument = (): CVDocument => ({
  personal: { fullName: "", email: "", phone: "", location: "", portfolio: "", linkedIn: "" },
  summary: "",
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
  languages: [],
  interests: [],
});

const text = (value: unknown, maximum = 2000) => typeof value === "string" ? value.slice(0, maximum) : "";
const object = (value: unknown): Record<string, unknown> => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
const array = (value: unknown): unknown[] => Array.isArray(value) ? value.slice(0, 40) : [];
const id = (value: unknown, fallback: string) => text(value, 80) || fallback;

export function readDocument(value: unknown): CVDocument {
  const source = object(value);
  const personal = object(source["personal"]);
  return {
    personal: { fullName: text(personal["fullName"], 160), email: text(personal["email"], 200), phone: text(personal["phone"], 80), location: text(personal["location"], 160), portfolio: text(personal["portfolio"], 300), linkedIn: text(personal["linkedIn"], 300) },
    summary: text(source["summary"], 4000),
    experience: array(source["experience"]).map((entry, index) => { const item = object(entry); return { id: id(item["id"], `experience-${index}`), role: text(item["role"], 160), company: text(item["company"], 160), start: text(item["start"], 50), end: text(item["end"], 50), details: text(item["details"], 4000) }; }),
    education: array(source["education"]).map((entry, index) => { const item = object(entry); return { id: id(item["id"], `education-${index}`), school: text(item["school"], 180), qualification: text(item["qualification"], 180), start: text(item["start"], 50), end: text(item["end"], 50), details: text(item["details"], 2000) }; }),
    skills: array(source["skills"]).map((entry) => text(entry, 80)).filter(Boolean),
    projects: array(source["projects"]).map((entry, index) => { const item = object(entry); return { id: id(item["id"], `project-${index}`), name: text(item["name"], 160), details: text(item["details"], 3000), link: text(item["link"], 300) }; }),
    certifications: array(source["certifications"]).map((entry, index) => { const item = object(entry); return { id: id(item["id"], `certification-${index}`), name: text(item["name"], 160), issuer: text(item["issuer"], 160), year: text(item["year"], 20) }; }),
    languages: array(source["languages"]).map((entry, index) => { const item = object(entry); return { id: id(item["id"], `language-${index}`), name: text(item["name"], 80), level: text(item["level"], 80) }; }),
    interests: array(source["interests"]).map((entry) => text(entry, 80)).filter(Boolean),
  };
}

export function cvCompletion(document: CVDocument): number {
  const checks = [Boolean(document.personal.fullName.trim()), Boolean(document.personal.email.trim() || document.personal.phone.trim()), Boolean(document.summary.trim()), document.experience.some((item) => item.role.trim() || item.company.trim()) || document.education.some((item) => item.school.trim() || item.qualification.trim()), document.skills.length > 0];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export function asJson(value: unknown): Json {
  return value as Json;
}

export function readSuggestions(value: unknown): SuggestionSet {
  const source = object(value);
  return {
    overview: text(source["overview"], 1200),
    suggestions: array(source["suggestions"]).map((entry, index) => {
      const item = object(entry);
      const status = item["status"] === "applied" || item["status"] === "dismissed" ? item["status"] : "new";
      return { id: id(item["id"], `suggestion-${index}`), section: text(item["section"], 80), title: text(item["title"], 160), suggestion: text(item["suggestion"], 1200), replacement: text(item["replacement"], 1600), status };
    }),
  };
}