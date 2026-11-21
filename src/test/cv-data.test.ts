import { describe, expect, it } from "vitest";
import { blankDocument, cvCompletion } from "@/lib/cv-data";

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