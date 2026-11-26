import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, CheckCircle2, ChevronDown, ChevronLeft, Crown, Download, Eye, EyeOff, ImagePlus, LayoutTemplate, Lightbulb, LoaderCircle, PanelLeftOpen, Redo2, Save, Sparkles, Trash2, Undo2 } from "lucide-react";
import { createPortal } from "react-dom";
import { useEffect, useMemo, useState, type ChangeEvent, type DragEvent } from "react";
import { toast } from "sonner";

import { EditorForm, type EditorSection, WorkspaceHeader } from "@/components/cv-workspace";
import { WorkspaceFooter } from "@/components/workspace-footer";
import { CVDocumentPreview } from "@/components/cv-document";
import { ResumeImportPanel } from "@/components/resume-import-panel";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { cvCompletion, isSectionComplete, type CVDocument, type CVSectionKey, type CVSuggestion, type SuggestionSet } from "@/lib/cv-data";
import { canMarkCVLive } from "@/lib/cv-library-data";
import { validateCVPhoto } from "@/lib/cv-photo-data";
import { pdfFilename, printPageSize } from "@/lib/pdf-data";
import { consumePendingResumeFile } from "@/lib/pending-resume-import";
import { generateSuggestions, getCV, listSuggestions, prepareCVDownload, publishCV, recordCVDownload, saveCV, saveSuggestions, unpublishCV, type CVRecord, type StoredSuggestions } from "@/lib/cvs.functions";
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
  const logDownload = useServerFn(recordCVDownload);
  const confirmDownload = useServerFn(prepareCVDownload);
  const makeLive = useServerFn(publishCV);
  const makePrivate = useServerFn(unpublishCV);
  const [cv, setCV] = useState<CVRecord | null>(null);
  const [document, setDocument] = useState<CVDocument | null>(null);
  const [title, setTitle] = useState("");
  const [targetCountry, setTargetCountry] = useState("");
  const [resumeConvention, setResumeConvention] = useState("standard");
  const [selectedTemplate, setSelectedTemplate] = useState("atlas");
  const [activeSection, setActiveSection] = useState<CVSectionKey>("personal");
  const [sectionPickerOpen, setSectionPickerOpen] = useState(false);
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
  const [updatingLiveStatus, setUpdatingLiveStatus] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [pendingImportFile] = useState<File | null>(() => prioritizeImport ? consumePendingResumeFile() : null);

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
    try {
      await confirmDownload({ data: { id: cvId } });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Your download could not be prepared.";
      if (message.includes("Upgrade to Premium")) { setUpgradeOpen(true); return; }
      toast.error(message);
      return;
    }
    setPrinting(true);
    const previousTitle = window.document.title;
    const printStyle = window.document.createElement("style");
    const cleanup = () => {
      printStyle.remove();
      window.document.title = previousTitle;
      setPrinting(false);
    };
    try {
      printStyle.textContent = `@media print { @page { size: ${printPageSize(document.design.pageSize)}; margin: 12mm; } .cv-print-preview { min-height: 297mm !important; } }`;
      window.document.head.appendChild(printStyle);
      window.document.title = pdfFilename(title).replace(/\.pdf$/i, "");
      await window.document.fonts?.ready;
      const images = Array.from(window.document.querySelectorAll<HTMLImageElement>("#cv-pdf-print-root img"));
      await Promise.all(images.map((image) => image.complete ? Promise.resolve() : new Promise<void>((resolve) => { image.addEventListener("load", () => resolve(), { once: true }); image.addEventListener("error", () => resolve(), { once: true }); })));
      window.addEventListener("afterprint", cleanup, { once: true });
      window.print();
      void logDownload({ data: { id: cvId, template: selectedTemplate } }).catch(() => undefined);
      window.setTimeout(cleanup, 60_000);
      toast.message("Choose Save as PDF in the print window to download your CV.");
    } catch {
      cleanup();
      toast.error("Your PDF could not be prepared. Please try again.");
    }
  }

  async function toggleLiveStatus() {
    if (!cv || !canMarkCVLive({ archived_at: null })) return;
    setUpdatingLiveStatus(true);
    try {
      const saved = await (cv.is_public ? makePrivate({ data: { id: cvId } }) : makeLive({ data: { id: cvId } }));
      setCV((current) => current ? { ...current, is_public: saved.is_public, share_token: saved.share_token } : current);
      toast.success(saved.is_public ? "Your CV is now Live. You can share its link from your library." : "Your CV is private again.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Your CV status could not be updated.");
    } finally {
      setUpdatingLiveStatus(false);
    }
  }

  if (!cv || !document || !template) return <main className="grid min-h-screen place-items-center bg-secondary text-muted-foreground"><LoaderCircle className="animate-spin" /></main>;
  const premiumTemplateLocked = cv.plan === "free" && template.access === "premium";
  const printDocument = printReady && !premiumTemplateLocked ? createPortal(<div id="cv-pdf-print-root" className="cv-print-portal"><CVDocumentPreview template={template} document={document} photoUrl={photoUrl} /></div>, window.document.body) : null;

  return <><main className="min-h-screen bg-secondary"><BuilderHeader title={title} completion={completion} live={cv.is_public} saveState={saveState} canUndo={history.length > 0} canRedo={future.length > 0} previewMode={previewMode} printing={printing} updatingLiveStatus={updatingLiveStatus} sectionPickerOpen={sectionPickerOpen} downloadLocked={premiumTemplateLocked} onTitle={(next) => { setTitle(next); setRevision((value) => value + 1); }} onUndo={undo} onRedo={redo} onBack={() => void navigate({ to: "/dashboard" })} onPreviewMode={() => setPreviewMode((value) => !value)} onSectionPicker={() => setSectionPickerOpen((open) => !open)} onDownload={() => void downloadPDF()} onToggleLive={() => void toggleLiveStatus()} /><div className="mx-auto w-full max-w-[1440px] px-4 py-5 xl:px-6"><div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]"><aside className={`${sectionPickerOpen ? "block" : "hidden"} rounded-md border border-border bg-card p-3 lg:sticky lg:top-5 lg:block lg:max-h-[calc(100vh-2.5rem)] lg:overflow-y-auto`}><div className="border-b border-border px-2 pb-3"><p className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">CV sections</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Choose a section to keep the editor focused.</p></div><div className="mt-2 grid gap-1">{document.design.sectionOrder.map((section) => <SectionControl key={section} section={section} active={activeSection === section} complete={isSectionComplete(document, section)} hidden={document.design.hiddenSections.includes(section)} onClick={() => { setActiveSection(section); setSectionPickerOpen(false); }} onToggle={() => toggleSection(section)} onDragStart={() => setDragging(section)} onDragOver={(event) => event.preventDefault()} onDrop={() => moveSection(section)} />)}</div></aside><div className="min-w-0 space-y-5"><section className="min-w-0 rounded-md border border-border bg-card shadow-card"><div className="border-b border-border px-5 py-5 sm:px-6"><div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start"><div className="min-w-0"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">{sectionLabels[activeSection]}</p><p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">Add only the details you want. Nothing is required to save, export, or make this CV Live.</p></div><span className="w-fit shrink-0 border border-primary/25 bg-accent px-2 py-1 text-xs font-extrabold text-primary">{completion}% guidance</span></div></div><div className="px-5 sm:px-6"><TemplateQuickSwitch selectedTemplate={selectedTemplate} plan={cv.plan} onTemplate={setTemplate} />{prioritizeImport ? <ResumeImportPanel cvId={cvId} currentDocument={document} onApply={updateDocument} initialFile={pendingImportFile} /> : null}{activeSection === "personal" ? <PhotoControl photoUrl={photoUrl} uploading={uploadingPhoto} hasPhoto={Boolean(document.personal.photoPath)} onChoose={choosePhoto} onRemove={() => void removePhoto()} /> : null}<div className="py-6"><EditorForm section={editorSection(activeSection)} document={document} targetCountry={targetCountry} resumeConvention={resumeConvention} onMetadataChange={(country, convention) => { setTargetCountry(country); setResumeConvention(convention); setRevision((value) => value + 1); }} onChange={updateDocument} /></div>{!prioritizeImport ? <ResumeImportPanel cvId={cvId} currentDocument={document} onApply={updateDocument} /> : null}<AISuggestions jobDescription={jobDescription} asking={asking} suggestions={suggestionRecord?.suggestions ?? null} onDescription={setJobDescription} onGenerate={() => void generateAI()} onChange={updateSuggestion} /></div></section><section className="min-w-0 rounded-md border border-border bg-card p-5 shadow-card sm:p-6"><div className="grid gap-3 border-b border-border pb-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"><div className="min-w-0"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Live preview</p><p className="mt-1 text-sm text-muted-foreground">{premiumTemplateLocked ? "Premium templates stay editable; upgrade to remove the watermark and download." : "This is the same A4 layout used for your PDF download."}</p></div><Button type="button" size="sm" variant={previewMode ? "secondary" : "outline"} aria-pressed={previewMode} onClick={() => setPreviewMode((value) => !value)}>{previewMode ? "Editing preview" : "A4 preview"}</Button></div><div className="mx-auto mt-6 max-w-[760px]"><CVDocumentPreview template={template} document={document} photoUrl={photoUrl} previewMode={previewMode} watermarked={premiumTemplateLocked} /></div></section></div></div></div></main><WorkspaceFooter /><Dialog open={upgradeOpen} onOpenChange={setUpgradeOpen}><DialogContent><DialogHeader><DialogTitle>Unlock this Premium template</DialogTitle><DialogDescription>You can keep editing this CV, but Free Forever cannot download a CV using a Premium template. Upgrade to Premium to remove the watermark, download this CV, and create unlimited CVs with every template.</DialogDescription></DialogHeader><DialogFooter><Button type="button" variant="outline" onClick={() => setUpgradeOpen(false)}>Use a Free template</Button><Button asChild><Link to="/plan"><Crown size={16} />View Premium plan</Link></Button></DialogFooter></DialogContent></Dialog>{printDocument}</>;
}

function BuilderHeader({ title, completion, live, saveState, canUndo, canRedo, previewMode, printing, updatingLiveStatus, sectionPickerOpen, downloadLocked, onTitle, onUndo, onRedo, onBack, onPreviewMode, onSectionPicker, onDownload, onToggleLive }: { title: string; completion: number; live: boolean; saveState: SaveState; canUndo: boolean; canRedo: boolean; previewMode: boolean; printing: boolean; updatingLiveStatus: boolean; sectionPickerOpen: boolean; downloadLocked: boolean; onTitle: (value: string) => void; onUndo: () => void; onRedo: () => void; onBack: () => void; onPreviewMode: () => void; onSectionPicker: () => void; onDownload: () => void; onToggleLive: () => void }) {
  return <header className="border-b border-border bg-background"><div className="mx-auto grid max-w-[1800px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 xl:px-6"><div className="flex min-w-0 flex-wrap items-center gap-2"><Button type="button" variant="text" size="sm" onClick={onBack}><ChevronLeft size={17} />Library</Button><Button type="button" variant="secondary" size="sm" className="lg:hidden" aria-expanded={sectionPickerOpen} onClick={onSectionPicker}><PanelLeftOpen size={17} />Sections</Button><Input aria-label="CV title" className="h-9 min-w-0 max-w-xs border-0 px-2 text-base font-extrabold shadow-none focus-visible:ring-1" value={title} maxLength={120} onChange={(event) => onTitle(event.target.value)} /><Button type="button" variant="secondary" size="icon" aria-label="Undo change" disabled={!canUndo} onClick={onUndo}><Undo2 size={17} /></Button><Button type="button" variant="secondary" size="icon" aria-label="Redo change" disabled={!canRedo} onClick={onRedo}><Redo2 size={17} /></Button><span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-bold text-muted-foreground">{saveState === "saving" ? <LoaderCircle size={14} className="animate-spin" /> : <Save size={14} />}{saveState === "failed" ? "Unable to save" : saveState === "saving" ? "Saving" : "Saved"}</span></div><div className="flex shrink-0 flex-wrap items-center justify-end gap-2"><span className="hidden text-xs font-bold text-muted-foreground sm:inline">{completion}% guidance</span><Button type="button" variant={live ? "secondary" : "outline"} size="sm" disabled={updatingLiveStatus} onClick={onToggleLive}>{updatingLiveStatus ? <LoaderCircle className="animate-spin" size={16} /> : <Check size={16} />}{live ? "Live" : "Mark Live"}</Button><Button type="button" variant={previewMode ? "secondary" : "outline"} size="sm" aria-pressed={previewMode} onClick={onPreviewMode}>{previewMode ? "Editing preview" : "PDF preview"}</Button><Button type="button" size="sm" disabled={printing} onClick={onDownload}>{printing ? <LoaderCircle className="animate-spin" size={16} /> : downloadLocked ? <Crown size={16} /> : <Download size={16} />}{printing ? "Preparing…" : downloadLocked ? "Upgrade to download" : "Download PDF"}</Button></div></div></header>;
}

function SectionControl({ section, active, complete, hidden, onClick, onToggle, onDragStart, onDragOver, onDrop }: { section: CVSectionKey; active: boolean; complete: boolean; hidden: boolean; onClick: () => void; onToggle: () => void; onDragStart: () => void; onDragOver: (event: DragEvent<HTMLDivElement>) => void; onDrop: () => void }) {
  return <div draggable onDragStart={onDragStart} onDragOver={onDragOver} onDrop={onDrop} className="flex items-center gap-1 rounded-md border border-transparent p-1 hover:border-border"><Button type="button" size="sm" variant={active ? "secondary" : "text"} className="min-w-0 flex-1 justify-start text-left" onClick={onClick}>{complete ? <CheckCircle2 className="shrink-0 text-primary" size={16} /> : <span className="h-4 w-4 shrink-0 rounded-full border border-border" />}<span className="min-w-0 truncate">{sectionLabels[section]}</span><ChevronDown className={`ml-auto shrink-0 transition-transform ${active ? "rotate-0" : "-rotate-90"}`} size={15} /></Button><Button type="button" size="icon" variant="text" className="h-8 min-h-8 w-8" aria-label={hidden ? `Show ${sectionLabels[section]}` : `Hide ${sectionLabels[section]}`} onClick={onToggle}>{hidden ? <EyeOff size={15} /> : <Eye size={15} />}</Button></div>;
}

function TemplateQuickSwitch({ selectedTemplate, plan, onTemplate }: { selectedTemplate: string; plan: "free" | "premium"; onTemplate: (slug: string) => void }) {
  const current = templates.find((item) => item.slug === selectedTemplate);
  return <section className="border-b border-border py-5"><div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(13rem,18rem)] md:items-end"><div className="flex min-w-0 items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-accent text-primary"><LayoutTemplate size={19} /></span><div className="min-w-0"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Template design</p><p className="mt-1 text-sm leading-6 text-muted-foreground">{current?.description ?? "Select a design to update the live preview."}{plan === "free" && current?.access === "premium" ? " Upgrade to Premium to download without a watermark." : ""}</p></div></div><div className="grid gap-2"><Label htmlFor="cv-template-picker">Choose a template</Label><select id="cv-template-picker" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-semibold text-foreground" value={selectedTemplate} onChange={(event) => onTemplate(event.target.value)}>{templates.map((item) => <option key={item.slug} value={item.slug}>{item.name} · {item.access === "premium" ? "Premium" : "Free"}</option>)}</select></div></div></section>;
}

function PhotoControl({ photoUrl, uploading, hasPhoto, onChoose, onRemove }: { photoUrl: string | null; uploading: boolean; hasPhoto: boolean; onChoose: (event: ChangeEvent<HTMLInputElement>) => void; onRemove: () => void }) {
  return <div className="mt-6 flex flex-wrap items-center gap-4 border-b border-border pb-6"><div className="grid h-16 w-16 place-items-center overflow-hidden rounded-md bg-accent text-primary">{photoUrl ? <img src={photoUrl} alt="Profile preview" className="h-full w-full object-cover" /> : <ImagePlus size={22} />}</div><div><p className="font-bold text-foreground">Profile photo <span className="font-normal text-muted-foreground">(optional)</span></p><p className="mt-1 text-sm text-muted-foreground">JPG, PNG, or WebP up to 2 MB. Only you can access it.</p><div className="mt-3 flex flex-wrap gap-2"><Button type="button" variant="outline" size="sm" disabled={uploading} onClick={() => document.getElementById("cv-profile-photo")?.click()}>{uploading ? <LoaderCircle className="animate-spin" size={15} /> : <ImagePlus size={15} />}{hasPhoto ? "Replace photo" : "Add photo"}</Button>{hasPhoto ? <Button type="button" variant="text" size="sm" onClick={onRemove}><Trash2 size={15} />Remove</Button> : null}</div><input id="cv-profile-photo" className="hidden" type="file" accept="image/jpeg,image/png,image/webp" onChange={onChoose} /></div></div>;
}


function AISuggestions({ jobDescription, asking, suggestions, onDescription, onGenerate, onChange }: { jobDescription: string; asking: boolean; suggestions: SuggestionSet | null; onDescription: (value: string) => void; onGenerate: () => void; onChange: (index: number, change: Partial<CVSuggestion>) => void }) { return <section className="mt-10 border-t border-border pt-7"><div className="flex items-center gap-2"><Lightbulb className="text-primary" size={20} /><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">AI tailoring</p><h2 className="mt-1 text-xl font-extrabold">Refine this CV for a target role.</h2></div></div><Label className="mt-5 block" htmlFor="builder-job-description">Target job description</Label><textarea id="builder-job-description" className="mt-2 min-h-36 w-full resize-y rounded-md border border-input bg-background p-3 text-sm leading-6 outline-none focus:ring-2 focus:ring-ring" value={jobDescription} maxLength={9000} onChange={(event) => onDescription(event.target.value)} placeholder="Paste the role responsibilities and requirements here." /><Button type="button" className="mt-3" variant="secondary" disabled={asking} onClick={onGenerate}>{asking ? <LoaderCircle className="animate-spin" size={17} /> : <Sparkles size={17} />}{asking ? "Reviewing your CV…" : "Get tailored suggestions"}</Button>{suggestions ? <div className="mt-6 grid gap-3"><p className="font-semibold text-foreground">{suggestions.overview}</p>{suggestions.suggestions.map((suggestion, index) => <div key={suggestion.id} className="border border-border p-4"><p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">{suggestion.section}</p><h3 className="mt-1 font-bold">{suggestion.title}</h3><textarea className="mt-3 min-h-20 w-full rounded-md border border-input bg-background p-2 text-sm leading-6 outline-none focus:ring-2 focus:ring-ring" value={suggestion.replacement} onChange={(event) => onChange(index, { replacement: event.target.value })} /><div className="mt-3 flex gap-2"><Button type="button" size="sm" variant="outline" onClick={() => onChange(index, { status: "applied" })}>Mark applied</Button><Button type="button" size="sm" variant="text" onClick={() => onChange(index, { status: "dismissed" })}>Dismiss</Button></div></div>)}</div> : null}</section>; }
