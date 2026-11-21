import { describe, expect, it } from "vitest";

import { pageSizeLabel, pdfFilename, printPageSize } from "@/lib/pdf-data";

describe("CV PDF export data", () => {
  it("keeps Unicode names while removing unsafe filename characters", () => {
    expect(pdfFilename("Résumé: Asha / Patel")).toBe("Résumé Asha Patel.pdf");
  });

  it("uses a dependable filename for a blank title", () => {
    expect(pdfFilename("   ")).toBe("hurrycv-cv.pdf");
  });

  it("maps the selected paper size to browser print settings", () => {
    expect(printPageSize("a4")).toBe("A4");
    expect(printPageSize("letter")).toBe("Letter");
    expect(pageSizeLabel("letter")).toBe("US Letter");
  });
});