import type { CVDocument, CVSectionKey } from "@/lib/cv-data";
import type { Template } from "@/lib/template-data";

const sectionLabels: Record<CVSectionKey, string> = {
  personal: "Personal details", summary: "Professional summary", experience: "Experience", education: "Education", skills: "Skills", projects: "Projects", certifications: "Certifications", languages: "Languages", awards: "Awards", volunteering: "Volunteer experience", publications: "Publications", references: "References", interests: "Interests", customSections: "Custom sections",
};

export function CVDocumentPreview({ template, document, photoUrl, previewMode = false, watermarked = false }: { template: Template; document: CVDocument; photoUrl: string | null; previewMode?: boolean; watermarked?: boolean }) {
  const visible = (section: CVSectionKey) => !document.design.hiddenSections.includes(section);
  const accent = { blue: "border-primary", cyan: "border-template-cyan", green: "border-template-green", navy: "border-template-navy", slate: "border-template-slate" }[document.design.accent];
  const padding = document.design.density === "compact" ? "p-6" : "p-8 sm:p-10";
  const font = document.design.font === "serif" ? "font-serif" : "font-sans";
  const centered = document.design.headerAlignment === "center";
  const paper = document.design.pageSize === "letter" ? "cv-page-letter" : "cv-page-a4";

  return <div className="cv-print-surface" data-cv-pdf><article className={`cv-document relative cv-layout-${template.layout} min-h-[680px] border-t-8 border border-border bg-card shadow-card ${accent} ${padding} ${font} ${paper} ${previewMode ? "cv-print-preview" : ""} ${template.layout === "sidebar" ? "border-l-[1.35rem]" : ""}`}>{watermarked ? <div className="cv-premium-watermark" aria-hidden="true"><span>PREMIUM TEMPLATE</span></div> : null}<CVHeader template={template} document={document} photoUrl={photoUrl} centered={centered} />{document.design.sectionOrder.map((section) => visible(section) ? <PreviewSection key={section} section={section} document={document} /> : null)}</article></div>;
}

function CVHeader({ template, document, photoUrl, centered }: { template: Template; document: CVDocument; photoUrl: string | null; centered: boolean }) {
  const contact = [document.personal.email, document.personal.phone, document.personal.location].filter(Boolean).join(" · ") || "Email · phone · location";
  const layoutClass = template.layout === "executive" ? "cv-executive-header" : template.layout === "profile" ? "cv-profile-header" : "";
  return <header className={`border-b border-border pb-5 ${centered ? "text-center" : ""} ${layoutClass}`}>{photoUrl ? <img src={photoUrl} alt="" className={`mb-4 h-16 w-16 rounded-md object-cover ${centered ? "mx-auto" : ""}`} /> : null}<h1 className="text-3xl font-extrabold text-foreground">{document.personal.fullName || "Your name"}</h1>{document.personal.headline ? <p className="mt-1 font-semibold text-primary">{document.personal.headline}</p> : null}<p className="mt-2 text-sm text-muted-foreground">{contact}</p></header>;
}

function PreviewSection({ section, document }: { section: CVSectionKey; document: CVDocument }) {
  if (section === "personal" || section === "customSections") return section === "customSections" ? <>{document.customSections.map((item) => <section key={item.id} className="cv-document-section mt-6"><h2 className="text-xs font-extrabold uppercase tracking-[0.13em] text-primary">{item.title || "Additional information"}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.entries.join(" · ")}</p></section>)}</> : null;
  const content: Record<Exclude<CVSectionKey, "personal" | "customSections">, string[]> = { summary: [document.summary], experience: document.experience.map((item) => `${item.role}${item.company ? ` · ${item.company}` : ""}${item.details ? ` — ${item.details}` : ""}`), education: document.education.map((item) => `${item.qualification}${item.school ? ` · ${item.school}` : ""}`), skills: document.skills, projects: document.projects.map((item) => `${item.name}${item.details ? ` — ${item.details}` : ""}`), certifications: document.certifications.map((item) => `${item.name}${item.issuer ? ` · ${item.issuer}` : ""}`), languages: document.languages.map((item) => `${item.name}${item.level ? ` · ${item.level}` : ""}`), awards: document.awards.map((item) => `${item.title}${item.issuer ? ` · ${item.issuer}` : ""}`), volunteering: document.volunteering.map((item) => `${item.role}${item.organization ? ` · ${item.organization}` : ""}`), publications: document.publications.map((item) => `${item.title}${item.publisher ? ` · ${item.publisher}` : ""}`), references: document.references.map((item) => `${item.name}${item.role ? ` · ${item.role}` : ""}`), interests: document.interests };
  const items = section === "summary" ? document.summary.split(/(?<=[.!?])\s+/) : content[section];
  if (!items?.some(Boolean)) return null;
  return <section className="cv-document-section mt-6"><h2 className="text-xs font-extrabold uppercase tracking-[0.13em] text-primary">{sectionLabels[section]}</h2><div className="mt-2 grid gap-2 text-sm leading-6 text-muted-foreground">{items.filter(Boolean).map((item, index) => <p key={`${section}-${index}`}>{item}</p>)}</div></section>;
}