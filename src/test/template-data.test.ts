import { describe, expect, it } from "vitest";

import { templates } from "@/lib/template-data";

describe("HurryCV template library", () => {
  it("includes the expanded shared selection for the gallery and CV builder", () => {
    expect(templates).toHaveLength(32);
    expect(templates.map((template) => template.slug)).toEqual(expect.arrayContaining(["atlas", "crest", "folio", "ledger", "stride", "sage", "summit", "smart", "classy", "sharp", "bubbles", "ladder", "white", "imessage", "puddle"]));
  });
});