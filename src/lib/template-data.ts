export type Template = {
  slug: string;
  name: string;
  category: string;
  access: "free" | "premium";
  description: string;
  accent: "blue" | "cyan" | "slate" | "green" | "navy";
  layout: "sidebar" | "editorial" | "compact" | "classic" | "split" | "executive" | "profile" | "monochrome" | "dark";
};

export const templates: Template[] = [
  { slug: "atlas", name: "Atlas", category: "Professional", access: "free", description: "Balanced hierarchy for focused professionals.", accent: "blue", layout: "sidebar" },
  { slug: "north", name: "North", category: "Minimal", access: "free", description: "Clear and understated, built for every role.", accent: "slate", layout: "classic" },
  { slug: "vertex", name: "Vertex", category: "Technical", access: "free", description: "Structured detail for engineering and data roles.", accent: "cyan", layout: "split" },
  { slug: "margin", name: "Margin", category: "ATS-friendly", access: "premium", description: "Simple, scannable, and beautifully direct.", accent: "navy", layout: "compact" },
  { slug: "arc", name: "Arc", category: "Creative", access: "premium", description: "A considered layout with a confident point of view.", accent: "green", layout: "editorial" },
  { slug: "frame", name: "Frame", category: "Executive", access: "premium", description: "Premium restraint for senior leadership stories.", accent: "blue", layout: "classic" },
  { slug: "canvas", name: "Canvas", category: "Student", access: "premium", description: "A strong first impression for early careers.", accent: "cyan", layout: "sidebar" },
  { slug: "column", name: "Column", category: "Modern", access: "premium", description: "Crisp detail with space to breathe.", accent: "slate", layout: "split" },
  { slug: "crest", name: "Crest", category: "Executive", access: "premium", description: "A polished leadership layout with an elevated executive header.", accent: "navy", layout: "executive" },
  { slug: "monarch", name: "Monarch", category: "Executive", access: "premium", description: "Structured, deliberate, and designed for senior-level applications.", accent: "blue", layout: "executive" },
  { slug: "folio", name: "Folio", category: "Creative", access: "premium", description: "A photo-led profile layout with measured visual detail.", accent: "slate", layout: "profile" },
  { slug: "ledger", name: "Ledger", category: "ATS-friendly", access: "premium", description: "Direct, single-column structure for content-first applications.", accent: "navy", layout: "monochrome" },
  { slug: "linea", name: "Linea", category: "ATS-friendly", access: "premium", description: "A precise, high-contrast format for scannable career history.", accent: "blue", layout: "monochrome" },
  { slug: "harbor", name: "Harbor", category: "Professional", access: "premium", description: "A refined sidebar layout for polished, balanced introductions.", accent: "green", layout: "sidebar" },
  { slug: "sage", name: "Sage", category: "Creative", access: "premium", description: "A composed green-led format for distinctive professional stories.", accent: "green", layout: "profile" },
  { slug: "solace", name: "Solace", category: "Minimal", access: "premium", description: "Soft visual structure with an easy-to-read editorial flow.", accent: "slate", layout: "editorial" },
  { slug: "bloom", name: "Bloom", category: "Student", access: "premium", description: "A warm, approachable introduction for emerging talent.", accent: "cyan", layout: "profile" },
  { slug: "smart", name: "Smart", category: "ATS-friendly", access: "premium", description: "A clean, highly scannable format for focused applications.", accent: "blue", layout: "compact" },
  { slug: "imessage", name: "IMessage", category: "Technical", access: "premium", description: "An organised modern layout for skills, impact, and clear milestones.", accent: "blue", layout: "split" },
  { slug: "puddle", name: "Puddle", category: "Creative", access: "premium", description: "A bold, high-contrast design for distinctive professional stories.", accent: "navy", layout: "dark" },
];