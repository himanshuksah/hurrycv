export type CVLibraryFilter = "all" | "live" | "draft" | "archived";

export type CVLibraryItem = {
  archived_at: string | null;
  is_public: boolean;
};

/** A CV can go live whenever its owner chooses; completion remains guidance only. */
export function canMarkCVLive(cv: Pick<CVLibraryItem, "archived_at">): boolean {
  return !cv.archived_at;
}

export function matchesCVLibraryFilter(cv: CVLibraryItem, filter: CVLibraryFilter): boolean {
  if (filter === "all") return true;
  if (filter === "archived") return Boolean(cv.archived_at);
  if (cv.archived_at) return false;
  return filter === "live" ? cv.is_public : !cv.is_public;
}

export const cvLibraryFilterLabels: Record<CVLibraryFilter, string> = {
  all: "All CVs",
  live: "Live CVs",
  draft: "Draft CVs",
  archived: "Archived CVs",
};