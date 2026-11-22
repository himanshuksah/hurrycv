export type Template = {
  slug: string;
  name: string;
  category: string;
  description: string;
  accent: "blue" | "cyan" | "slate" | "green" | "navy";
  layout: "sidebar" | "editorial" | "compact" | "classic" | "split" | "executive" | "profile" | "monochrome" | "dark";
};

export const templates: Template[] = [
  { slug: "atlas", name: "Atlas", category: "Professional", description: "Balanced hierarchy for focused professionals.", accent: "blue", layout: "sidebar" },
  { slug: "north", name: "North", category: "Minimal", description: "Clear and understated, built for every role.", accent: "slate", layout: "classic" },
  { slug: "vertex", name: "Vertex", category: "Technical", description: "Structured detail for engineering and data roles.", accent: "cyan", layout: "split" },
  { slug: "margin", name: "Margin", category: "ATS-friendly", description: "Simple, scannable, and beautifully direct.", accent: "navy", layout: "compact" },
  { slug: "arc", name: "Arc", category: "Creative", description: "A considered layout with a confident point of view.", accent: "green", layout: "editorial" },
  { slug: "frame", name: "Frame", category: "Executive", description: "Premium restraint for senior leadership stories.", accent: "blue", layout: "classic" },
  { slug: "canvas", name: "Canvas", category: "Student", description: "A strong first impression for early careers.", accent: "cyan", layout: "sidebar" },
  { slug: "column", name: "Column", category: "Modern", description: "Crisp detail with space to breathe.", accent: "slate", layout: "split" },
  { slug: "outline", name: "Outline", category: "Professional", description: "Confident structure for career transitions.", accent: "navy", layout: "compact" },
  { slug: "signal", name: "Signal", category: "Technical", description: "An organized home for high-impact work.", accent: "green", layout: "editorial" },
  { slug: "crest", name: "Crest", category: "Executive", description: "A polished leadership layout with an elevated executive header.", accent: "navy", layout: "executive" },
  { slug: "monarch", name: "Monarch", category: "Executive", description: "Structured, deliberate, and designed for senior-level applications.", accent: "blue", layout: "executive" },
  { slug: "folio", name: "Folio", category: "Creative", description: "A photo-led profile layout with measured visual detail.", accent: "slate", layout: "profile" },
  { slug: "clarity", name: "Clarity", category: "Minimal", description: "A calm two-column layout that keeps the story readable.", accent: "slate", layout: "profile" },
  { slug: "ledger", name: "Ledger", category: "ATS-friendly", description: "Direct, single-column structure for content-first applications.", accent: "navy", layout: "monochrome" },
  { slug: "linea", name: "Linea", category: "ATS-friendly", description: "A precise, high-contrast format for scannable career history.", accent: "blue", layout: "monochrome" },
  { slug: "harbor", name: "Harbor", category: "Professional", description: "A refined sidebar layout for polished, balanced introductions.", accent: "green", layout: "sidebar" },
  { slug: "stride", name: "Stride", category: "Modern", description: "Clean visual rhythm for adaptable, contemporary careers.", accent: "cyan", layout: "split" },
  { slug: "sage", name: "Sage", category: "Creative", description: "A composed green-led format for distinctive professional stories.", accent: "green", layout: "profile" },
  { slug: "noir", name: "Noir", category: "Modern", description: "A confident contrast-led CV for bold, focused applications.", accent: "navy", layout: "monochrome" },
  { slug: "solace", name: "Solace", category: "Minimal", description: "Soft visual structure with an easy-to-read editorial flow.", accent: "slate", layout: "editorial" },
  { slug: "bloom", name: "Bloom", category: "Student", description: "A warm, approachable introduction for emerging talent.", accent: "cyan", layout: "profile" },
  { slug: "summit", name: "Summit", category: "Executive", description: "A measured, high-authority presentation for career leadership.", accent: "navy", layout: "executive" },
  { slug: "signal-blue", name: "Signal Blue", category: "Technical", description: "A clear, analytical layout for modern technical careers.", accent: "blue", layout: "split" },
  { slug: "smart", name: "Smart", category: "ATS-friendly", description: "A clean, highly scannable format for focused applications.", accent: "blue", layout: "compact" },
  { slug: "classy", name: "Classy", category: "Professional", description: "A calm, polished structure with timeless visual balance.", accent: "slate", layout: "classic" },
  { slug: "sharp", name: "Sharp", category: "ATS-friendly", description: "A precise, high-contrast layout for content-first CVs.", accent: "navy", layout: "monochrome" },
  { slug: "bubbles", name: "Bubbles", category: "Creative", description: "A friendly profile-led design with a memorable introduction.", accent: "cyan", layout: "profile" },
  { slug: "ladder", name: "Ladder", category: "Executive", description: "A structured sidebar layout for detailed leadership stories.", accent: "green", layout: "sidebar" },
  { slug: "white", name: "White", category: "Minimal", description: "A crisp, spacious design for direct and readable applications.", accent: "slate", layout: "classic" },
  { slug: "imessage", name: "IMessage", category: "Technical", description: "An organised modern layout for skills, impact, and clear milestones.", accent: "blue", layout: "split" },
  { slug: "puddle", name: "Puddle", category: "Creative", description: "A bold, high-contrast design for distinctive professional stories.", accent: "navy", layout: "dark" },
];