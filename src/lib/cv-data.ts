import type { Json } from "@/integrations/supabase/types";

export type PersonalDetails = {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  portfolio: string;
  linkedIn: string;
  website: string;
  dateOfBirth: string;
  nationality: string;
  workAuthorization: string;
  photoPath: string;
};

export type Experience = { id: string; role: string; company: string; start: string; end: string; details: string };
export type Education = { id: string; school: string; qualification: string; start: string; end: string; details: string };
export type Project = { id: string; name: string; details: string; link: string };
export type Certification = { id: string; name: string; issuer: string; year: string };
export type Language = { id: string; name: string; level: string };
export type Award = { id: string; title: string; issuer: string; year: string; details: string };
export type VolunteerExperience = { id: string; role: string; organization: string; start: string; end: string; details: string };
export type Publication = { id: string; title: string; publisher: string; year: string; link: string };
export type Reference = { id: string; name: string; role: string; company: string; contact: string };
export type CustomSection = { id: string; title: string; entries: string[] };

export type CVDocument = {
  personal: PersonalDetails;
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: string[];
  projects: Project[];
  certifications: Certification[];
  languages: Language[];
  awards: Award[];
  volunteering: VolunteerExperience[];
  publications: Publication[];
  references: Reference[];
  interests: string[];
  customSections: CustomSection[];
};

export type CVSuggestion = { id: string; section: string; title: string; suggestion: string; replacement: string; status: "new" | "applied" | "dismissed" };
export type SuggestionSet = { overview: string; suggestions: CVSuggestion[] };

export const blankDocument = (): CVDocument => ({
  personal: { fullName: "", headline: "", email: "", phone: "", location: "", portfolio: "", linkedIn: "", website: "", dateOfBirth: "", nationality: "", workAuthorization: "", photoPath: "" },
  summary: "",
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
  languages: [],
  awards: [],
  volunteering: [],
  publications: [],
  references: [],
  interests: [],
  customSections: [],
});

const text = (value: unknown, maximum = 2000) => typeof value === "string" ? value.slice(0, maximum) : "";
const object = (value: unknown): Record<string, unknown> => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
const array = (value: unknown): unknown[] => Array.isArray(value) ? value.slice(0, 40) : [];
const id = (value: unknown, fallback: string) => text(value, 80) || fallback;

export function readDocument(value: unknown): CVDocument {
  const source = object(value);
  const personal = object(source["personal"]);
  return {
    personal: { fullName: text(personal["fullName"], 160), headline: text(personal["headline"], 180), email: text(personal["email"], 200), phone: text(personal["phone"], 80), location: text(personal["location"], 160), portfolio: text(personal["portfolio"], 300), linkedIn: text(personal["linkedIn"], 300), website: text(personal["website"], 300), dateOfBirth: text(personal["dateOfBirth"], 50), nationality: text(personal["nationality"], 100), workAuthorization: text(personal["workAuthorization"], 160), photoPath: text(personal["photoPath"], 500) },
    summary: text(source["summary"], 4000),
    experience: array(source["experience"]).map((entry, index) => { const item = object(entry); return { id: id(item["id"], `experience-${index}`), role: text(item["role"], 160), company: text(item["company"], 160), start: text(item["start"], 50), end: text(item["end"], 50), details: text(item["details"], 4000) }; }),
    education: array(source["education"]).map((entry, index) => { const item = object(entry); return { id: id(item["id"], `education-${index}`), school: text(item["school"], 180), qualification: text(item["qualification"], 180), start: text(item["start"], 50), end: text(item["end"], 50), details: text(item["details"], 2000) }; }),
    skills: array(source["skills"]).map((entry) => text(entry, 80)).filter(Boolean),
    projects: array(source["projects"]).map((entry, index) => { const item = object(entry); return { id: id(item["id"], `project-${index}`), name: text(item["name"], 160), details: text(item["details"], 3000), link: text(item["link"], 300) }; }),
    certifications: array(source["certifications"]).map((entry, index) => { const item = object(entry); return { id: id(item["id"], `certification-${index}`), name: text(item["name"], 160), issuer: text(item["issuer"], 160), year: text(item["year"], 20) }; }),
    languages: array(source["languages"]).map((entry, index) => { const item = object(entry); return { id: id(item["id"], `language-${index}`), name: text(item["name"], 80), level: text(item["level"], 80) }; }),
    awards: array(source["awards"]).map((entry, index) => { const item = object(entry); return { id: id(item["id"], `award-${index}`), title: text(item["title"], 180), issuer: text(item["issuer"], 160), year: text(item["year"], 20), details: text(item["details"], 1200) }; }),
    volunteering: array(source["volunteering"]).map((entry, index) => { const item = object(entry); return { id: id(item["id"], `volunteer-${index}`), role: text(item["role"], 160), organization: text(item["organization"], 160), start: text(item["start"], 50), end: text(item["end"], 50), details: text(item["details"], 2400) }; }),
    publications: array(source["publications"]).map((entry, index) => { const item = object(entry); return { id: id(item["id"], `publication-${index}`), title: text(item["title"], 200), publisher: text(item["publisher"], 160), year: text(item["year"], 20), link: text(item["link"], 300) }; }),
    references: array(source["references"]).map((entry, index) => { const item = object(entry); return { id: id(item["id"], `reference-${index}`), name: text(item["name"], 160), role: text(item["role"], 160), company: text(item["company"], 160), contact: text(item["contact"], 200) }; }),
    interests: array(source["interests"]).map((entry) => text(entry, 80)).filter(Boolean),
    customSections: array(source["customSections"]).map((entry, index) => { const item = object(entry); return { id: id(item["id"], `custom-${index}`), title: text(item["title"], 120), entries: array(item["entries"]).map((item) => text(item, 1200)).filter(Boolean).slice(0, 20) }; }),
  };
}

export function cvCompletion(document: CVDocument): number {
  const checks = [Boolean(document.personal.fullName.trim()), Boolean(document.personal.email.trim() || document.personal.phone.trim()), Boolean(document.summary.trim()), document.experience.some((item) => item.role.trim() || item.company.trim()) || document.education.some((item) => item.school.trim() || item.qualification.trim()), document.skills.length > 0];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export function asJson(value: unknown): Json {
  return value as Json;
}

export const cvDeleteConfirmation = "DELETE CV";

export function isCVDeletionConfirmed(value: unknown): boolean {
  return typeof value === "string" && value.trim() === cvDeleteConfirmation;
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