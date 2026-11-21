import { describe, expect, it } from "vitest";

import { blankDocument, readDocument } from "@/lib/cv-data";
import { cvPhotoMaxBytes, validateCVPhoto } from "@/lib/cv-photo-data";

describe("CV builder design settings", () => {
  it("keeps only supported template settings and completes the section order", () => {
    const document = readDocument({ design: { accent: "green", density: "compact", sectionOrder: ["skills", "personal", "skills", "unknown"], hiddenSections: ["references", "unknown"] } });

    expect(document.design.accent).toBe("green");
    expect(document.design.sectionOrder.slice(0, 2)).toEqual(["skills", "personal"]);
    expect(document.design.sectionOrder).toHaveLength(blankDocument().design.sectionOrder.length);
    expect(document.design.hiddenSections).toEqual(["references"]);
  });
});

describe("CV photo validation", () => {
  it("rejects an image over the 2 MB private photo limit", () => {
    expect(validateCVPhoto({ type: "image/png", size: cvPhotoMaxBytes + 1 })).toBe("Choose an image smaller than 2 MB.");
  });
});