import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, ChevronLeft, Copy, Download, Eye, EyeOff, Globe2, ImagePlus, LayoutTemplate, Lightbulb, LoaderCircle, Redo2, Save, Sparkles, Trash2, Undo2 } from "lucide-react";
import { createPortal } from "react-dom";
import { useEffect, useMemo, useState, type ChangeEvent, type DragEvent } from "react";
import { toast } from "sonner";

import { EditorForm, type EditorSection, WorkspaceHeader } from "@/components/cv-workspace";
import { CVDocumentPreview } from "@/components/cv-document";
import { ResumeImportPanel } from "@/components/resume-import-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { cvCompletion, type CVDocument, type CVSectionKey, type CVSuggestion, type SuggestionSet } from "@/lib/cv-data";
import { validateCVPhoto } from "@/lib/cv-photo-data";
import { pageSizeLabel, pdfFilename, printPageSize } from "@/lib/pdf-data";
import { addCVShareRecipient, generateSuggestions, getCV, listCVShareRecipients, listSuggestions, publishCV, removeCVShareRecipient, saveCV, saveSuggestions, unpublishCV, type CVRecord, type CVShareRecipient, type StoredSuggestions } from "@/lib/cvs.functions";
import { templates } from "@/lib/template-data";

const sectionLabels: Record<CVSectionKey, string> = {
  personal: "Personal details", summary: "Professional summary", experience: "Experience", education: "Education", skills: "Skills", projects: "Projects", certifications: "Certifications", languages: "Languages", awards: "Awards", volunteering: "Volunteer experience", publications: "Publications", references: "References", interests: "Interests", customSections: "Custom sections",
};

const editorSection = (section: CVSectionKey): EditorSection => {
  if (["awards", "volunteering", "publications", "references", "customSections"].includes(section)) return "extras";
  if (section === "personal" || section === "summary" || section === "experience" || section === "education" || section === "skills" || section === "projects" || section === "certifications" || section === "languages" || section === "interests") return section;
  return "extras";
};

type SaveState = "saved" | "saving" | "failed";

export function FullCVBuilderPage({ cvId, prioritizeImport = false }: { cvId: string; prioritizeImport?: boolean }) {
  const navigate = useNavigate();
  const fetchCV = useServerFn(getCV);
  const persistCV = useServerFn(saveCV);
  const fetchSuggestions = useServerFn(listSuggestions);
  const askAI = useServerFn(generateSuggestions);
  const persistSuggestions = useServerFn(saveSuggestions);
  const enableSharing = useServerFn(publishCV);
  const disableSharing = useServerFn(unpublishCV);
  const fetchShareRecipients = useServerFn(listCVShareRecipients);
  const addShareRecipient = useServerFn(addCVShareRecipient);
  const removeShareRecipient = useServerFn(removeCVShareRecipient);
  const [cv, setCV] = useState<CVRecord | null>(null);
  const [document, setDocument] = useState<CVDocument | null>(null);
  const [title, setTitle] = useState("");
  const [targetCountry, setTargetCountry] = useState("");
  const [resumeConvention, setResumeConvention] = useState("standard");
  const [selectedTemplate, setSelectedTemplate] = useState("atlas");
  const [activeSection, setActiveSection] = useState<CVSectionKey>("personal");
  const [history, setHistory] = useState<CVDocument[]>([]);
  const [future, setFuture] = useState<CVDocument[]>([]);
  const [revision, setRevision] = useState(0);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [dragging, setDragging] = useState<CVSectionKey | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [suggestionRecord, setSuggestionRecord] = useState<StoredSuggestions | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [asking, setAsking] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [printReady, setPrintReady] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareRecipients, setShareRecipients] = useState<CVShareRecipient[]>([]);
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientBusy, setRecipientBusy] = useState(false);

  useEffect(() => { setPrintReady(true); }, []);

  useEffect(() => {
    let active = true;
    void fetchCV({ data: { id: cvId } }).then((loaded) => {
      if (!active) return;
      setCV(loaded);
      setDocument(loaded.document);
      setTitle(loaded.title);
      setTargetCountry(loaded.target_country);
      setResumeConvention(loaded.resume_convention);
      setSelectedTemplate(loaded.selected_template || "atlas");
    }).catch(() => { toast.error("This CV could not be opened."); void navigate({ to: "/dashboard" }); });
    return () => { active = false; };
  }, [cvId, fetchCV, navigate]);

  useEffect(() => {
    if (!cv) return;
    void fetchSuggestions({ data: { cvId } }).then((saved) => {
      setSuggestionRecord(saved);
      if (saved) setJobDescription(saved.job_description);
    }).catch(() => undefined);
  }, [cv, cvId, fetchSuggestions]);

  useEffect(() => {
    if (!cv) return;
    void fetchShareRecipients({ data: { cvId } }).then(setShareRecipients).catch(() => undefined);
  }, [cv, cvId, fetchShareRecipients]);

  useEffect(() => {
    if (!document?.personal.photoPath) { setPhotoUrl(null); return; }
    let active = true;
    void supabase.storage.from("cv-photos").createSignedUrl(document.personal.photoPath, 3600).then(({ data, error }) => {
      if (!active || error) return;
      setPhotoUrl(data.signedUrl);
    });
    return () => { active = false; };
  }, [document?.personal.photoPath]);

  useEffect(() => {
    if (!document || revision === 0) return;
    setSaveState("saving");
    const timer = window.setTimeout(() => {
      void persistCV({ data: { id: cvId, title, document, targetCountry, resumeConvention, selectedTemplate } }).then((saved) => {
        setSaveState("saved");
        setCV((current) => current ? { ...current, ...saved } : current);
      }).catch(() => setSaveState("failed"));
    }, 650);
    return () => window.clearTimeout(timer);
  }, [cvId, document, persistCV, resumeConvention, revision, selectedTemplate, targetCountry, title]);

  const template = useMemo(() => templates.find((item) => item.slug === selectedTemplate) ?? templates[0], [selectedTemplate]);
  const completion = document ? cvCompletion(document) : 0;

  function updateDocument(next: CVDocument) {
    if (!document) return;
    setHistory((entries) => [...entries, document].slice(-60));
    setFuture([]);
    setDocument(next);
    setRevision((value) => value + 1);
  }

  function undo() {
    if (!document) return;
    const previous = history.at(-1);
    if (!previous) return;
    setHistory((entries) => entries.slice(0, -1));
    setFuture((entries) => [document, ...entries].slice(0, 60));
    setDocument(previous);
    setRevision((value) => value + 1);
  }

  function redo() {
    if (!document) return;
    const next = future[0];
    if (!next) return;
    setFuture((entries) => entries.slice(1));
    setHistory((entries) => [...entries, document].slice(-60));
    setDocument(next);
    setRevision((value) => value + 1);
  }

  function updateDesign(change: Partial<CVDocument["design"]>) {
    if (!document) return;
    updateDocument({ ...document, design: { ...document.design, ...change } });
  }

  function setTemplate(slug: string) {
    setSelectedTemplate(slug);
    setRevision((value) => value + 1);
  }

  function moveSection(target: CVSectionKey) {
    if (!document || !dragging || target === dragging) return;
    const order = document.design.sectionOrder.filter((section) => section !== dragging);
    const targetIndex = order.indexOf(target);
    order.splice(targetIndex < 0 ? order.length : targetIndex, 0, dragging);
    updateDesign({ sectionOrder: order });
    setDragging(null);
  }

  function toggleSection(section: CVSectionKey) {
    if (!document) return;
    const hidden = document.design.hiddenSections.includes(section)
      ? document.design.hiddenSections.filter((item) => item !== section)
      : [...document.design.hiddenSections, section];
    updateDesign({ hiddenSections: hidden });
  }

  async function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !document) return;
    const issue = validateCVPhoto(file);
    if (issue) { toast.error(issue); return; }
    setUploadingPhoto(true);
    try {
      const { data: identity, error: identityError } = await supabase.auth.getUser();
      const user = identity.user;
      if (identityError || !user) throw new Error("Please sign in again to upload a photo.");
      const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const path = `${user.id}/${cvId}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from("cv-photos").upload(path, file, { contentType: file.type, upsert: false });
      if (uploadError) throw uploadError;
      const previous = document.personal.photoPath;
      updateDocument({ ...document, personal: { ...document.personal, photoPath: path } });
      if (previous) void supabase.storage.from("cv-photos").remove([previous]);
      toast.success("Profile photo added.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The photo could not be uploaded.");
    } finally { setUploadingPhoto(false); }
  }

  async function removePhoto() {
    if (!document?.personal.photoPath) return;
    const path = document.personal.photoPath;
    const { error } = await supabase.storage.from("cv-photos").remove([path]);
    if (error) { toast.error("The photo could not be removed."); return; }
    updateDocument({ ...document, personal: { ...document.personal, photoPath: "" } });
    toast.success("Profile photo removed.");
  }

  async function generateAI() {
    if (jobDescription.trim().length < 80) { toast.error("Paste a fuller job description first."); return; }
    setAsking(true);
    try {
      const saved = await askAI({ data: { cvId, jobDescription } });
      setSuggestionRecord(saved);
      toast.success("Your tailored suggestions are ready.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Suggestions could not be created."); } finally { setAsking(false); }
  }

  function updateSuggestion(index: number, change: Partial<CVSuggestion>) {
    if (!suggestionRecord) return;
    const suggestions: SuggestionSet = { ...suggestionRecord.suggestions, suggestions: suggestionRecord.suggestions.suggestions.map((item, itemIndex) => itemIndex === index ? { ...item, ...change } : item) };
    const next = { ...suggestionRecord, suggestions };
    setSuggestionRecord(next);
    void persistSuggestions({ data: { id: next.id, suggestions } }).catch(() => toast.error("Suggestion changes could not be saved."));
  }

  async function downloadPDF() {
    if (!document) return;
    setPrinting(true);
    const previousTitle = window.document.title;
    const printStyle = window.document.createElement("style");
    const cleanup = () => {
      printStyle.remove();
      window.document.title = previousTitle;
      setPrinting(false);
    };
    try {
      printStyle.textContent = `@media print { @page { size: ${printPageSize(document.design.pageSize)}; margin: 12mm; } }`;
      window.document.head.appendChild(printStyle);
      window.document.title = pdfFilename(title).replace(/\.pdf$/i, "");
      await window.document.fonts?.ready;
      const images = Array.from(window.document.querySelectorAll<HTMLImageElement>("#cv-pdf-print-root img"));
      await Promise.all(images.map((image) => image.complete ? Promise.resolve() : new Promise<void>((resolve) => { image.addEventListener("load", () => resolve(), { once: true }); image.addEventListener("error", () => resolve(), { once: true }); })));
      window.addEventListener("afterprint", cleanup, { once: true });
      window.print();
      window.setTimeout(cleanup, 60_000);
      toast.message("Choose Save as PDF in the print window to download your CV.");
    } catch {
      cleanup();
      toast.error("Your PDF could not be prepared. Please try again.");
    }
  }

  async function setPublicSharing(next: boolean) {
    if (!cv) return;
    setSharing(true);
    try {
      const shared = next ? await enableSharing({ data: { id: cvId } }) : await disableSharing({ data: { id: cvId } });
      setCV((current) => current ? { ...current, ...shared } : current);
      toast.success(next ? "Your public CV link is ready." : "Your CV is private again.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sharing could not be updated.");
    } finally { setSharing(false); }
  }

  async function copyShareLink() {
    if (!cv?.share_token) return;
    const link = `${window.location.origin}/cv/${cv.share_token}`;
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Public CV link copied.");
    } catch {
      toast.error("We could not copy the link. Please try again.");
    }
  }

  async function addEmailRecipient() {
    if (!recipientEmail.trim()) return;
    setRecipientBusy(true);
    try {
      const recipient = await addShareRecipient({ data: { cvId, email: recipientEmail } });
      setShareRecipients((current) => [...current, recipient]);
      setRecipientEmail("");
      toast.success("Email-specific access added.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "This email could not be given access.");
    } finally { setRecipientBusy(false); }
  }

  async function removeEmailRecipient(id: string) {
    setRecipientBusy(true);
    try {
      await removeShareRecipient({ data: { id } });
      setShareRecipients((current) => current.filter((recipient) => recipient.id !== id));
      toast.success("Email-specific access removed.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "This email could not be removed.");
    } finally { setRecipientBusy(false); }
  }

  if (!cv || !document || !template) return <main className="grid min-h-screen place-items-center bg-secondary text-muted-foreground"><LoaderCircle className="animate-spin" /></main>;
  const printDocument = printReady ? createPortal(<div id="cv-pdf-print-root" className="cv-print-portal"><CVDocumentPreview template={template} document={document} photoUrl={photoUrl} /></div>, window.document.body) : null;

  return <><main className="min-h-screen bg-secondary"><BuilderHeader title={title} completion={completion} saveState={saveState} canUndo={history.length > 0} canRedo={future.length > 0} previewMode={previewMode} printing={printing} onTitle={(next) => { setTitle(next); setRevision((value) => value + 1); }} onUndo={undo} onRedo={redo} onBack={() => void navigate({ to: "/dashboard" })} onPreviewMode={() => setPreviewMode((value) => !value)} onDownload={() => void downloadPDF()} /><div className="mx-auto grid max-w-[1600px] gap-5 px-4 py-5 xl:grid-cols-[220px_minmax(0,1fr)_minmax(360px,0.8fr)] xl:px-6"><aside className="rounded-md border border-border bg-card p-3 xl:sticky xl:top-5 xl:max-h-[calc(100vh-2.5rem)] xl:overflow-y-auto"><p className="px-2 pb-2 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">CV sections</p><div className="grid gap-1">{document.design.sectionOrder.map((section) => <SectionControl key={section} section={section} active={activeSection === section} hidden={document.design.hiddenSections.includes(section)} onClick={() => setActiveSection(section)} onToggle={() => toggleSection(section)} onDragStart={() => setDragging(section)} onDragOver={(event) => event.preventDefault()} onDrop={() => moveSection(section)} />)}</div></aside><section className="min-w-0 rounded-md border border-border bg-card p-5 shadow-card sm:p-7"><div className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">{sectionLabels[activeSection]}</p><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Choose a section to update your content. Your CV preview updates as you work.</p></div><span className="shrink-0 text-sm font-bold text-primary">{completion}% complete</span></div><TemplateQuickSwitch selectedTemplate={selectedTemplate} onTemplate={setTemplate} />{prioritizeImport ? <ResumeImportPanel cvId={cvId} currentDocument={document} onApply={updateDocument} /> : null}{activeSection === "personal" ? <PhotoControl photoUrl={photoUrl} uploading={uploadingPhoto} hasPhoto={Boolean(document.personal.photoPath)} onChoose={choosePhoto} onRemove={() => void removePhoto()} /> : null}<div className="pt-7"><EditorForm section={editorSection(activeSection)} document={document} targetCountry={targetCountry} resumeConvention={resumeConvention} onMetadataChange={(country, convention) => { setTargetCountry(country); setResumeConvention(convention); setRevision((value) => value + 1); }} onChange={updateDocument} /></div>{!prioritizeImport ? <ResumeImportPanel cvId={cvId} currentDocument={document} onApply={updateDocument} /> : null}<BuilderSettings document={document} selectedTemplate={selectedTemplate} onTemplate={setTemplate} onDesign={updateDesign} isPublic={cv.is_public} shareToken={cv.share_token} sharing={sharing} onPublicSharing={setPublicSharing} onCopyLink={() => void copyShareLink()} recipientEmail={recipientEmail} recipients={shareRecipients} recipientBusy={recipientBusy} onRecipientEmail={setRecipientEmail} onAddRecipient={() => void addEmailRecipient()} onRemoveRecipient={(id) => void removeEmailRecipient(id)} /><AISuggestions jobDescription={jobDescription} asking={asking} suggestions={suggestionRecord?.suggestions ?? null} onDescription={setJobDescription} onGenerate={() => void generateAI()} onChange={updateSuggestion} /></section><section className="min-w-0"><div className="sticky top-5 mx-auto max-w-[470px]"><p className="mb-3 text-sm font-bold uppercase tracking-[0.14em] text-muted-foreground">{previewMode ? `PDF preview · ${pageSizeLabel(document.design.pageSize)}` : "Live preview"}</p><CVDocumentPreview template={template} document={document} photoUrl={photoUrl} previewMode={previewMode} /></div></section></div></main>{printDocument}</>;
}

function BuilderHeader({ title, completion, saveState, canUndo, canRedo, previewMode, printing, onTitle, onUndo, onRedo, onBack, onPreviewMode, onDownload }: { title: string; completion: number; saveState: SaveState; canUndo: boolean; canRedo: boolean; previewMode: boolean; printing: boolean; onTitle: (value: string) => void; onUndo: () => void; onRedo: () => void; onBack: () => void; onPreviewMode: () => void; onDownload: () => void }) {
  return <header className="border-b border-border bg-background"><div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-2 px-4 py-3 xl:px-6"><Button type="button" variant="text" size="sm" onClick={onBack}><ChevronLeft size={17} />Library</Button><Input aria-label="CV title" className="h-9 max-w-xs border-0 px-2 text-base font-extrabold shadow-none focus-visible:ring-1" value={title} maxLength={120} onChange={(event) => onTitle(event.target.value)} /><Button type="button" variant="secondary" size="icon" aria-label="Undo change" disabled={!canUndo} onClick={onUndo}><Undo2 size={17} /></Button><Button type="button" variant="secondary" size="icon" aria-label="Redo change" disabled={!canRedo} onClick={onRedo}><Redo2 size={17} /></Button><span className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground">{saveState === "saving" ? <LoaderCircle size={14} className="animate-spin" /> : <Save size={14} />}{saveState === "failed" ? "Unable to save" : saveState === "saving" ? "Saving" : "Saved"}</span><div className="ml-auto flex flex-wrap items-center gap-2"><span className="text-sm font-bold text-primary">{completion}% complete</span><Button type="button" variant={previewMode ? "secondary" : "outline"} size="sm" aria-pressed={previewMode} onClick={onPreviewMode}>{previewMode ? "Editing preview" : "PDF preview"}</Button><Button type="button" size="sm" disabled={printing} onClick={onDownload}>{printing ? <LoaderCircle className="animate-spin" size={16} /> : <Download size={16} />}{printing ? "Preparing…" : "Download PDF"}</Button></div></div></header>;
}

function SectionControl({ section, active, hidden, onClick, onToggle, onDragStart, onDragOver, onDrop }: { section: CVSectionKey; active: boolean; hidden: boolean; onClick: () => void; onToggle: () => void; onDragStart: () => void; onDragOver: (event: DragEvent<HTMLDivElement>) => void; onDrop: () => void }) {
  return <div draggable onDragStart={onDragStart} onDragOver={onDragOver} onDrop={onDrop} className="flex items-center gap-1 rounded-md border border-transparent p-1 hover:border-border"><Button type="button" size="sm" variant={active ? "secondary" : "text"} className="min-w-0 flex-1 justify-start text-left" onClick={onClick}>{sectionLabels[section]}</Button><Button type="button" size="icon" variant="text" className="h-8 min-h-8 w-8" aria-label={hidden ? `Show ${sectionLabels[section]}` : `Hide ${sectionLabels[section]}`} onClick={onToggle}>{hidden ? <EyeOff size={15} /> : <Eye size={15} />}</Button></div>;
}

function TemplateQuickSwitch({ selectedTemplate, onTemplate }: { selectedTemplate: string; onTemplate: (slug: string) => void }) {
  const current = templates.find((item) => item.slug === selectedTemplate);
  return <section className="border-b border-border py-6"><div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,16rem)] sm:items-end"><div className="flex min-w-0 items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-accent text-primary"><LayoutTemplate size={19} /></span><div className="min-w-0"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Template</p><h2 className="mt-1 font-extrabold">Try a different layout</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">{current?.description ?? "Select a design to update the live preview."}</p></div></div><div className="grid gap-2"><Label htmlFor="cv-template-picker">Current design</Label><select id="cv-template-picker" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-semibold text-foreground" value={selectedTemplate} onChange={(event) => onTemplate(event.target.value)}>{templates.map((item) => <option key={item.slug} value={item.slug}>{item.name} · {item.category}</option>)}</select></div></div></section>;
}

function PhotoControl({ photoUrl, uploading, hasPhoto, onChoose, onRemove }: { photoUrl: string | null; uploading: boolean; hasPhoto: boolean; onChoose: (event: ChangeEvent<HTMLInputElement>) => void; onRemove: () => void }) {
  return <div className="mt-6 flex flex-wrap items-center gap-4 border-b border-border pb-6"><div className="grid h-16 w-16 place-items-center overflow-hidden rounded-md bg-accent text-primary">{photoUrl ? <img src={photoUrl} alt="Profile preview" className="h-full w-full object-cover" /> : <ImagePlus size={22} />}</div><div><p className="font-bold text-foreground">Profile photo <span className="font-normal text-muted-foreground">(optional)</span></p><p className="mt-1 text-sm text-muted-foreground">JPG, PNG, or WebP up to 2 MB. Only you can access it.</p><div className="mt-3 flex flex-wrap gap-2"><Button type="button" variant="outline" size="sm" disabled={uploading} onClick={() => document.getElementById("cv-profile-photo")?.click()}>{uploading ? <LoaderCircle className="animate-spin" size={15} /> : <ImagePlus size={15} />}{hasPhoto ? "Replace photo" : "Add photo"}</Button>{hasPhoto ? <Button type="button" variant="text" size="sm" onClick={onRemove}><Trash2 size={15} />Remove</Button> : null}</div><input id="cv-profile-photo" className="hidden" type="file" accept="image/jpeg,image/png,image/webp" onChange={onChoose} /></div></div>;
}

function BuilderSettings({ document, selectedTemplate, onTemplate, onDesign, isPublic, shareToken, sharing, onPublicSharing, onCopyLink, recipientEmail, recipients, recipientBusy, onRecipientEmail, onAddRecipient, onRemoveRecipient }: { document: CVDocument; selectedTemplate: string; onTemplate: (slug: string) => void; onDesign: (change: Partial<CVDocument["design"]>) => void; isPublic: boolean; shareToken: string; sharing: boolean; onPublicSharing: (next: boolean) => void; onCopyLink: () => void; recipientEmail: string; recipients: CVShareRecipient[]; recipientBusy: boolean; onRecipientEmail: (value: string) => void; onAddRecipient: () => void; onRemoveRecipient: (id: string) => void }) {
  const hasSharedAccess = isPublic || recipients.length > 0;
  return <section className="mt-10 border-t border-border pt-7"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Template & design</p><h2 className="mt-2 text-2xl font-extrabold">Make the layout yours.</h2><div className="mt-6 grid gap-3 sm:grid-cols-2">{templates.map((template) => <Button key={template.slug} type="button" variant={selectedTemplate === template.slug ? "secondary" : "outline"} className="h-auto min-h-16 justify-start px-4 py-3 text-left" onClick={() => onTemplate(template.slug)}><span><span className="block font-bold">{template.name}</span><span className="mt-1 block text-xs font-normal text-muted-foreground">{template.category}</span></span>{selectedTemplate === template.slug ? <Check className="ml-auto text-primary" size={17} /> : null}</Button>)}</div><div className="mt-7 grid gap-4 sm:grid-cols-2"><SelectSetting label="Accent" value={document.design.accent} onChange={(accent) => onDesign({ accent: accent as CVDocument["design"]["accent"] })} options={["blue", "cyan", "green", "navy", "slate"]} /><SelectSetting label="Font style" value={document.design.font} onChange={(font) => onDesign({ font: font as CVDocument["design"]["font"] })} options={["sans", "serif"]} /><SelectSetting label="Information density" value={document.design.density} onChange={(density) => onDesign({ density: density as CVDocument["design"]["density"] })} options={["comfortable", "compact"]} /><SelectSetting label="Header alignment" value={document.design.headerAlignment} onChange={(headerAlignment) => onDesign({ headerAlignment: headerAlignment as CVDocument["design"]["headerAlignment"] })} options={["left", "center"]} /><SelectSetting label="Page size" value={document.design.pageSize} onChange={(pageSize) => onDesign({ pageSize: pageSize as CVDocument["design"]["pageSize"] })} options={["a4", "letter"]} /></div><div className="mt-8 border-t border-border pt-7"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Public link</p><h3 className="mt-2 text-lg font-extrabold">Let visitors view this CV.</h3><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Only people with your unique link can open it. You can make it private again at any time.</p></div><Button type="button" variant={isPublic ? "secondary" : "primary"} disabled={sharing} onClick={() => onPublicSharing(!isPublic)}>{sharing ? <LoaderCircle className="animate-spin" size={16} /> : <Globe2 size={16} />}{isPublic ? "Make private" : "Create public link"}</Button></div>{hasSharedAccess && shareToken ? <div className="mt-5 flex flex-wrap items-center gap-3 border border-primary/20 bg-accent p-3"><p className="min-w-0 flex-1 break-all text-sm font-semibold text-foreground">{isPublic ? "Public CV link is active" : "Invite-only CV link is ready"}</p><Button type="button" size="sm" variant="outline" onClick={onCopyLink}><Copy size={15} />Copy link</Button></div> : null}<div className="mt-7 border-t border-border pt-6"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Email-specific access</p><h3 className="mt-2 text-lg font-extrabold">Share only with invited people.</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Add an email address. That person must sign in with the same email before the unique CV link opens for them.</p><div className="mt-4 flex flex-col gap-2 sm:flex-row"><Input type="email" aria-label="Invite email address" value={recipientEmail} onChange={(event) => onRecipientEmail(event.target.value)} placeholder="person@example.com" /><Button type="button" variant="outline" disabled={recipientBusy || !recipientEmail.trim()} onClick={onAddRecipient}>{recipientBusy ? <LoaderCircle className="animate-spin" size={16} /> : <Globe2 size={16} />}Add email</Button></div>{recipients.length > 0 ? <div className="mt-4 grid gap-2">{recipients.map((recipient) => <div key={recipient.id} className="flex items-center justify-between gap-3 border border-border bg-background px-3 py-2"><span className="min-w-0 break-all text-sm font-semibold text-foreground">{recipient.recipient_email}</span><Button type="button" size="icon" variant="text" aria-label={`Remove ${recipient.recipient_email}`} disabled={recipientBusy} onClick={() => onRemoveRecipient(recipient.id)}><Trash2 size={16} /></Button></div>)}</div> : null}</div></div></section>;
}

function SelectSetting({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) { return <div className="grid gap-2"><Label>{label}</Label><select className="h-10 rounded-md border border-input bg-background px-3 text-sm" value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option} value={option}>{option[0]?.toUpperCase()}{option.slice(1)}</option>)}</select></div>; }

function AISuggestions({ jobDescription, asking, suggestions, onDescription, onGenerate, onChange }: { jobDescription: string; asking: boolean; suggestions: SuggestionSet | null; onDescription: (value: string) => void; onGenerate: () => void; onChange: (index: number, change: Partial<CVSuggestion>) => void }) { return <section className="mt-10 border-t border-border pt-7"><div className="flex items-center gap-2"><Lightbulb className="text-primary" size={20} /><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">AI tailoring</p><h2 className="mt-1 text-xl font-extrabold">Refine this CV for a target role.</h2></div></div><Label className="mt-5 block" htmlFor="builder-job-description">Target job description</Label><textarea id="builder-job-description" className="mt-2 min-h-36 w-full resize-y rounded-md border border-input bg-background p-3 text-sm leading-6 outline-none focus:ring-2 focus:ring-ring" value={jobDescription} maxLength={9000} onChange={(event) => onDescription(event.target.value)} placeholder="Paste the role responsibilities and requirements here." /><Button type="button" className="mt-3" variant="secondary" disabled={asking} onClick={onGenerate}>{asking ? <LoaderCircle className="animate-spin" size={17} /> : <Sparkles size={17} />}{asking ? "Reviewing your CV…" : "Get tailored suggestions"}</Button>{suggestions ? <div className="mt-6 grid gap-3"><p className="font-semibold text-foreground">{suggestions.overview}</p>{suggestions.suggestions.map((suggestion, index) => <div key={suggestion.id} className="border border-border p-4"><p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">{suggestion.section}</p><h3 className="mt-1 font-bold">{suggestion.title}</h3><textarea className="mt-3 min-h-20 w-full rounded-md border border-input bg-background p-2 text-sm leading-6 outline-none focus:ring-2 focus:ring-ring" value={suggestion.replacement} onChange={(event) => onChange(index, { replacement: event.target.value })} /><div className="mt-3 flex gap-2"><Button type="button" size="sm" variant="outline" onClick={() => onChange(index, { status: "applied" })}>Mark applied</Button><Button type="button" size="sm" variant="text" onClick={() => onChange(index, { status: "dismissed" })}>Dismiss</Button></div></div>)}</div> : null}</section>; }
