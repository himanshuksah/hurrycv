import { describe, expect, it } from "vitest";

import { pageSizeLabel, pdfFilename, printPageSize } from "@/lib/pdf-data";

describe("CV PDF export data", () => {
  it("keeps Unicode names while removing unsafe filename characters", () => {
    expect(pdfFilename("Résumé: Asha / Patel")).toBe("Résumé Asha Patel.pdf");
  });

  it("uses a dependable filename for a blank title", () => {
    expect(pdfFilename("   ")).toBe("technical-himanshu-cv.pdf");
  });

  it("always exports CV downloads in A4 format", () => {
    expect(printPageSize("a4")).toBe("A4");
    expect(printPageSize("letter")).toBe("A4");
    expect(pageSizeLabel("letter")).toBe("US Letter");
  });
});