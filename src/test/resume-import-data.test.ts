import { describe, expect, it } from "vitest";

import { blankDocument, type CVDocument } from "@/lib/cv-data";
import { confidenceLabel, mergeImportedSections, readResumeImportConfidence, validateResumeFile } from "@/lib/resume-import-data";

describe("resume file validation", () => {
  it("accepts a DOCX resume under 10 MB", () => {
    expect(validateResumeFile({ name: "Asha-Patel-CV.docx", type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", size: 1_024 })).toBeNull();
  });

  it("rejects a resume over the 10 MB private upload limit", () => {
    expect(validateResumeFile({ name: "resume.pdf", type: "application/pdf", size: 10 * 1024 * 1024 + 1 })).toBe("Choose a resume smaller than 10 MB.");
  });
});

describe("resume import confidence", () => {
  it("rounds and bounds confidence for every section", () => {
    const confidence = readResumeImportConfidence({ personal: 92.7, experience: 150, skills: -12 });
    expect(confidence.personal).toBe(93);
    expect(confidence.experience).toBe(100);
    expect(confidence.skills).toBe(0);
    expect(confidenceLabel(confidence.personal)).toBe("High confidence");
  });
});

describe("selective resume import", () => {
  it("only adds selected sections and preserves unselected existing content", () => {
    const current = blankDocument();
    current.personal.fullName = "Asha Patel";
    current.skills = ["Figma"];
    const incoming: CVDocument = { ...blankDocument(), personal: { ...blankDocument().personal, fullName: "Different Name" }, experience: [{ id: "source", role: "Designer", company: "Acme", start: "2024", end: "Present", details: "Led research." }], skills: ["Figma", "Accessibility"] };
    const merged = mergeImportedSections(current, incoming, ["experience", "skills"]);
    expect(merged.personal.fullName).toBe("Asha Patel");
    expect(merged.experience).toHaveLength(1);
    expect(merged.skills).toEqual(["Figma", "Accessibility"]);
  });
});