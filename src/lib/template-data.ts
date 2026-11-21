export type Template = {
  slug: string;
  name: string;
  category: string;
  description: string;
  accent: "blue" | "cyan" | "slate" | "green" | "navy";
  layout: "sidebar" | "editorial" | "compact" | "classic" | "split";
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
];