import { describe, expect, it } from "vitest";

import { templates } from "@/lib/template-data";

describe("Technical Himanshu CV Builder template library", () => {
  it("includes the expanded shared selection for the gallery and CV builder", () => {
    expect(templates).toHaveLength(20);
    expect(templates.map((template) => template.slug)).toEqual(expect.arrayContaining(["atlas", "crest", "folio", "ledger", "sage", "smart", "imessage", "puddle"]));
  });

  it("does not list the same visual template design more than once", () => {
    const visualSignatures = templates.map((template) => `${template.layout}:${template.accent}`);

    expect(new Set(visualSignatures)).toHaveLength(templates.length);
  });

  it("keeps exactly three templates available on Free Forever", () => {
    expect(templates.filter((template) => template.access === "free").map((template) => template.slug)).toEqual(["atlas", "north", "vertex"]);
    expect(templates.filter((template) => template.access === "premium")).toHaveLength(17);
  });
});