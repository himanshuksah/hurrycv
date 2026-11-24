import { describe, expect, it } from "vitest";
import { canMarkCVLive, matchesCVLibraryFilter } from "@/lib/cv-library-data";

describe("CV library filters", () => {
  const live = { archived_at: null, is_public: true };
  const draft = { archived_at: null, is_public: false };
  const archived = { archived_at: "2026-11-24T00:00:00.000Z", is_public: true };

  it("shows every CV when All is selected", () => {
    expect([live, draft, archived].filter((cv) => matchesCVLibraryFilter(cv, "all"))).toHaveLength(3);
  });

  it("keeps Live, Draft, and Archive results separate", () => {
    expect(matchesCVLibraryFilter(live, "live")).toBe(true);
    expect(matchesCVLibraryFilter(draft, "draft")).toBe(true);
    expect(matchesCVLibraryFilter(archived, "archived")).toBe(true);
    expect(matchesCVLibraryFilter(archived, "live")).toBe(false);
  });

  it("allows an owner to mark even a blank active CV as Live", () => {
    expect(canMarkCVLive({ archived_at: null })).toBe(true);
    expect(canMarkCVLive({ archived_at: "2026-11-24T00:00:00.000Z" })).toBe(false);
  });
});