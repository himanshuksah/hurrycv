import { describe, expect, it } from "vitest";
import { blankDocument, cvCompletion, isSectionComplete, isShareToken, readDocument } from "@/lib/cv-data";
import { isShareEmail, normalizeShareEmail } from "@/lib/cv-sharing-data";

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

describe("CV section completion", () => {
  it("marks personal details complete only when a name and contact method are provided", () => {
    const document = blankDocument();
    document.personal.fullName = "Asha Patel";
    expect(isSectionComplete(document, "personal")).toBe(false);

    document.personal.email = "asha@example.com";
    expect(isSectionComplete(document, "personal")).toBe(true);
  });
});

describe("public CV sharing", () => {
  it("accepts an opaque UUID share token", () => {
    expect(isShareToken("fa204d13-9d68-476e-9c9d-5594ee3dc0ae")).toBe(true);
  });

  it("rejects an internal CV id or malformed visitor token", () => {
    expect(isShareToken("example-cv")).toBe(false);
  });

  it("normalizes a recipient email before granting email-only access", () => {
    expect(normalizeShareEmail("  Hiring.Manager@Example.com ")).toBe("hiring.manager@example.com");
    expect(isShareEmail("hiring.manager@example.com")).toBe(true);
  });
});