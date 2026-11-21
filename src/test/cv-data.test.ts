import { describe, expect, it } from "vitest";
import { blankDocument, cvCompletion, cvDeleteConfirmation, isCVDeletionConfirmed, readDocument } from "@/lib/cv-data";

describe("CV completion", () => {
  it("reports 0 for a blank CV", () => {
    expect(cvCompletion(blankDocument())).toBe(0);
  });

  it("reports 100 when contact details, summary, experience, and skills are present", () => {
    const document = blankDocument();
    document.personal.fullName = "Asha Patel";
    document.personal.email = "asha@example.com";
    document.summary = "Product designer focused on accessible workflows.";
    document.experience = [{ id: "experience-1", role: "Product Designer", company: "Acme", start: "2023", end: "Present", details: "Led research." }];
    document.skills = ["Research"];

    expect(cvCompletion(document)).toBe(100);
  });
});

describe("international CV data", () => {
  it("keeps sensitive personal fields optional while preserving a target-ready profile", () => {
    const document = readDocument({ personal: { fullName: "Aarav सिंह", headline: "Product designer" }, awards: [{ id: "award-1", title: "Design Prize", issuer: "University", year: "2025", details: "National finalist" }] });

    expect(document.personal.fullName).toBe("Aarav सिंह");
    expect(document.personal.dateOfBirth).toBe("");
    expect(document.personal.nationality).toBe("");
    expect(document.awards).toHaveLength(1);
  });
});

describe("CV removal confirmation", () => {
  it("requires the exact permanent removal phrase", () => {
    expect(isCVDeletionConfirmed(cvDeleteConfirmation)).toBe(true);
    expect(isCVDeletionConfirmed("delete cv")).toBe(false);
  });
});