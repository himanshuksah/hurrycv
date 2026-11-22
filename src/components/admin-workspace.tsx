import { useServerFn } from "@tanstack/react-start";
import { FilePenLine, FileText, LoaderCircle, Search, ShieldAlert, Trash2, Upload } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { adminCVDeleteConfirmation, adminResumeDeleteConfirmation } from "@/lib/admin-data";
import { getAdminCV, getAdminResumeImport, deleteAdminCV, deleteAdminResumeImport, listAdminActivity, listAdminCVs, listAdminResumeImports, saveAdminCV, saveAdminResumeImport } from "@/lib/admin.functions";
import { AppHeader } from "@/components/app-header";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { confidenceLabel } from "@/lib/resume-import-data";

type AdminView = "cvs" | "imports" | "activity";
type DeleteTarget = { kind: "cv" | "resume"; id: string; label: string } | null;
type AdminCV = Awaited<ReturnType<typeof getAdminCV>>;
type AdminImport = Awaited<ReturnType<typeof getAdminResumeImport>>;

function formattedDate(value: string) { return new Date(value).toLocaleString(); }
function documentText(document: unknown) { return JSON.stringify(document, null, 2); }

export function AdminWorkspace() {
  const fetchCVs = useServerFn(listAdminCVs);
  const fetchImports = useServerFn(listAdminResumeImports);
  const fetchActivity = useServerFn(listAdminActivity);
  const fetchCV = useServerFn(getAdminCV);
  const fetchImport = useServerFn(getAdminResumeImport);
  const saveCV = useServerFn(saveAdminCV);
  const saveImport = useServerFn(saveAdminResumeImport);
  const removeCV = useServerFn(deleteAdminCV);
  const removeImport = useServerFn(deleteAdminResumeImport);
  const [view, setView] = useState<AdminView>("cvs");
  const [search, setSearch] = useState("");
  const [cvs, setCVs] = useState<Awaited<ReturnType<typeof listAdminCVs>>>([]);
  const [imports, setImports] = useState<Awaited<ReturnType<typeof listAdminResumeImports>>>([]);
  const [activity, setActivity] = useState<Awaited<ReturnType<typeof listAdminActivity>>>([]);
  const [selectedCV, setSelectedCV] = useState<AdminCV | null>(null);
  const [selectedImport, setSelectedImport] = useState<AdminImport | null>(null);
  const [cvJson, setCVJson] = useState("");
  const [importJson, setImportJson] = useState("");
  const [confidenceJson, setConfidenceJson] = useState("");
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<DeleteTarget>(null);
  const [confirmation, setConfirmation] = useState("");
  const [accessDenied, setAccessDenied] = useState(false);

  const load = async (nextView = view) => {
    setLoading(true);
    try {
      if (nextView === "cvs") setCVs(await fetchCVs({ data: { query: search } }));
      if (nextView === "imports") setImports(await fetchImports({ data: { query: search } }));
      if (nextView === "activity") setActivity(await fetchActivity());
      setAccessDenied(false);
    } catch (error) {
      setAccessDenied(true);
      toast.error(error instanceof Error ? error.message : "Administrator records could not be loaded.");
    } finally { setLoading(false); }
  };

  useEffect(() => { void load(view); }, [view]);

  const heading = useMemo(() => view === "cvs" ? "CV review" : view === "imports" ? "Resume imports" : "Administrator activity", [view]);

  async function openCV(id: string) {
    setDetailLoading(true);
    try {
      const record = await fetchCV({ data: { id } });
      setSelectedCV(record);
      setSelectedImport(null);
      setCVJson(documentText(record.document));
    } catch (error) { toast.error(error instanceof Error ? error.message : "This CV could not be opened."); } finally { setDetailLoading(false); }
  }

  async function openImport(id: string) {
    setDetailLoading(true);
    try {
      const record = await fetchImport({ data: { id } });
      setSelectedImport(record);
      setSelectedCV(null);
      setImportJson(documentText(record.document ?? {}));
      setConfidenceJson(documentText(record.confidence));
    } catch (error) { toast.error(error instanceof Error ? error.message : "This import could not be opened."); } finally { setDetailLoading(false); }
  }

  async function saveSelectedCV() {
    if (!selectedCV) return;
    let document: unknown;
    try { document = JSON.parse(cvJson) as unknown; } catch { toast.error("Correct the CV data before saving."); return; }
    setSaving(true);
    try {
      await saveCV({ data: { id: selectedCV.id, title: selectedCV.title, document, targetCountry: selectedCV.target_country, resumeConvention: selectedCV.resume_convention, selectedTemplate: selectedCV.selected_template } });
      toast.success("CV changes saved.");
      await openCV(selectedCV.id);
      await load("cvs");
    } catch (error) { toast.error(error instanceof Error ? error.message : "This CV could not be saved."); } finally { setSaving(false); }
  }

  async function saveSelectedImport() {
    if (!selectedImport) return;
    let document: unknown;
    let confidence: unknown;
    try { document = JSON.parse(importJson) as unknown; confidence = JSON.parse(confidenceJson) as unknown; } catch { toast.error("Correct the parsed data and confidence values before saving."); return; }
    setSaving(true);
    try {
      await saveImport({ data: { id: selectedImport.id, document, confidence } });
      toast.success("Parsed resume changes saved.");
      await openImport(selectedImport.id);
      await load("imports");
    } catch (error) { toast.error(error instanceof Error ? error.message : "This parsed resume could not be saved."); } finally { setSaving(false); }
  }

  async function confirmDelete() {
    if (!deleting) return;
    try {
      if (deleting.kind === "cv") await removeCV({ data: { id: deleting.id, confirmation } }); else await removeImport({ data: { id: deleting.id, confirmation } });
      toast.success(deleting.kind === "cv" ? "CV permanently removed." : "Private resume import permanently removed.");
      setSelectedCV(null); setSelectedImport(null); setDeleting(null); setConfirmation("");
      await load(deleting.kind === "cv" ? "cvs" : "imports");
    } catch (error) { toast.error(error instanceof Error ? error.message : "This item could not be removed."); }
  }

  if (accessDenied) return <main className="min-h-screen bg-secondary"><AppHeader variant="workspace" /><section className="mx-auto max-w-xl px-5 py-24 text-center"><ShieldAlert className="mx-auto text-destructive" size={36} /><h1 className="mt-5 text-3xl font-extrabold">Administrator access required</h1><p className="mt-3 leading-7 text-muted-foreground">This area is available only to verified HurryCV administrators.</p></section></main>;

  return <main className="min-h-screen bg-secondary"><AppHeader variant="workspace" /><section className="border-b border-border bg-background"><div className="mx-auto grid max-w-7xl gap-6 px-5 py-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:px-8"><div className="min-w-0"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Administrator workspace</p><h1 className="mt-3 text-3xl font-extrabold tracking-normal sm:text-4xl">Review CV records with confidence.</h1><p className="mt-3 max-w-2xl leading-7 text-muted-foreground">Select a record, inspect the owner-scoped information, and make only the corrections that are needed.</p></div><div className="grid grid-cols-3 gap-3"><AdminMetric label="CV queue" value={cvs.length} /><AdminMetric label="Import queue" value={imports.length} /><AdminMetric label="Activity" value={activity.length} /></div></div></section><section className="mx-auto grid max-w-7xl gap-8 px-5 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(380px,0.72fr)] lg:px-8"><div className="min-w-0"><div className="grid gap-4 border border-border bg-card p-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"><div className="flex flex-wrap gap-1"><Button size="sm" variant={view === "cvs" ? "primary" : "text"} onClick={() => setView("cvs")}><FileText size={16} />CVs</Button><Button size="sm" variant={view === "imports" ? "primary" : "text"} onClick={() => setView("imports")}><Upload size={16} />Imports</Button><Button size="sm" variant={view === "activity" ? "primary" : "text"} onClick={() => setView("activity")}><ShieldAlert size={16} />Activity</Button></div>{view !== "activity" ? <div className="relative min-w-0"><Search className="pointer-events-none absolute left-3 top-2.5 text-muted-foreground" size={16} /><Input className="w-full pl-9 sm:w-72" placeholder="Search name, title, or owner" value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void load(); }} /></div> : null}</div><div className="mt-7"><div className="flex items-end justify-between gap-4"><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Review queue</p><h2 className="mt-2 text-2xl font-extrabold">{heading}</h2></div><span className="shrink-0 text-sm text-muted-foreground">{view === "cvs" ? cvs.length : view === "imports" ? imports.length : activity.length} items</span></div>{loading ? <div className="mt-8 flex items-center gap-3 text-muted-foreground"><LoaderCircle className="animate-spin" size={19} />Loading records…</div> : view === "cvs" ? <div className="mt-5 grid gap-3">{cvs.map((record) => <Button type="button" variant="secondary" onClick={() => void openCV(record.id)} className="h-auto w-full justify-start border border-border bg-card p-5 text-left transition hover:border-primary/50" key={record.id}><div className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-4"><div className="min-w-0"><p className="truncate text-xs font-bold uppercase tracking-[0.12em] text-primary">{record.ownerName ?? "Unknown account"}</p><h3 className="mt-2 truncate font-extrabold">{record.title}</h3><p className="mt-1 truncate text-sm text-muted-foreground">{record.target_country || "No target country"} · {record.selected_template} · Updated {formattedDate(record.updated_at)}</p></div><span className="shrink-0 text-xl font-extrabold text-primary">{record.completion}%</span></div></Button>)}{!cvs.length ? <EmptyRecords label="No CVs are ready for review." /> : null}</div> : view === "imports" ? <div className="mt-5 grid gap-3">{imports.map((record) => <Button type="button" variant="secondary" onClick={() => void openImport(record.id)} className="h-auto w-full justify-start border border-border bg-card p-5 text-left transition hover:border-primary/50" key={record.id}><p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">{record.status}</p><h3 className="mt-2 truncate font-extrabold">{record.file_name}</h3><p className="mt-1 truncate text-sm text-muted-foreground">{record.ownerName ?? "Unknown account"} · {Math.round(record.file_size / 1024)} KB · {formattedDate(record.created_at)}</p>{record.safe_error ? <p className="mt-3 text-sm text-destructive">{record.safe_error}</p> : null}</Button>)}{!imports.length ? <EmptyRecords label="No resume imports are ready for review." /> : null}</div> : <div className="mt-5 grid gap-3">{activity.map((record) => <div className="border border-border bg-card p-4" key={record.id}><p className="text-sm font-bold capitalize">{record.action} {record.entity_type.replace("_", " ")}</p><p className="mt-1 text-sm text-muted-foreground">{formattedDate(record.created_at)}</p></div>)}{!activity.length ? <EmptyRecords label="No administrator actions have been recorded yet." /> : null}</div>}</div></div><aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">{detailLoading ? <div className="flex items-center gap-3 border border-border bg-card p-6 text-muted-foreground"><LoaderCircle className="animate-spin" size={19} />Opening record…</div> : selectedCV ? <CVDetail record={selectedCV} value={cvJson} onTitle={(title) => setSelectedCV({ ...selectedCV, title })} onChange={setCVJson} saving={saving} onSave={() => void saveSelectedCV()} onDelete={() => { setDeleting({ kind: "cv", id: selectedCV.id, label: selectedCV.title }); setConfirmation(""); }} /> : selectedImport ? <ImportDetail record={selectedImport} documentValue={importJson} confidenceValue={confidenceJson} onDocumentChange={setImportJson} onConfidenceChange={setConfidenceJson} saving={saving} onSave={() => void saveSelectedImport()} onDelete={() => { setDeleting({ kind: "resume", id: selectedImport.id, label: selectedImport.file_name }); setConfirmation(""); }} /> : <div className="border border-dashed border-border bg-background p-8 text-center"><ShieldAlert className="mx-auto text-primary" size={26} /><h2 className="mt-4 text-lg font-extrabold">Choose a record</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Select a CV or import from the review queue to inspect its current details.</p></div>}</aside></section><AlertDialog open={Boolean(deleting)} onOpenChange={(open) => { if (!open) { setDeleting(null); setConfirmation(""); } }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Permanently remove {deleting?.kind === "cv" ? "this CV" : "this private resume"}?</AlertDialogTitle><AlertDialogDescription>{deleting?.kind === "cv" ? "The related private uploads and saved suggestions will also be removed." : "The original private file and its parsed data will be removed."} Type {deleting?.kind === "cv" ? adminCVDeleteConfirmation : adminResumeDeleteConfirmation} to confirm.</AlertDialogDescription></AlertDialogHeader><div><Label htmlFor="admin-delete-confirmation">Confirmation</Label><Input id="admin-delete-confirmation" className="mt-2" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="off" /></div><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" disabled={confirmation !== (deleting?.kind === "cv" ? adminCVDeleteConfirmation : adminResumeDeleteConfirmation)} onClick={(event) => { event.preventDefault(); void confirmDelete(); }}>Remove permanently</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></main>;
}

function AdminMetric({ label, value }: { label: string; value: number }) { return <div className="min-w-20 border-l-2 border-primary bg-secondary px-3 py-2"><p className="text-xs font-semibold text-muted-foreground">{label}</p><p className="mt-1 text-xl font-extrabold text-foreground">{value}</p></div>; }

function EmptyRecords({ label }: { label: string }) { return <div className="border-y border-border py-12 text-center text-muted-foreground">{label}</div>; }

function CVDetail({ record, value, onTitle, onChange, saving, onSave, onDelete }: { record: AdminCV; value: string; onTitle: (title: string) => void; onChange: (value: string) => void; saving: boolean; onSave: () => void; onDelete: () => void }) { return <section className="border border-border bg-card p-5 shadow-card"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">CV review</p><h2 className="mt-2 text-xl font-extrabold">{record.ownerName ?? "Unknown account"}</h2></div><Button size="icon" variant="text" aria-label="Remove CV" className="text-destructive hover:text-destructive" onClick={onDelete}><Trash2 size={17} /></Button></div><Label className="mt-6 block" htmlFor="admin-cv-title">CV title</Label><Input id="admin-cv-title" className="mt-2" value={record.title} onChange={(event) => onTitle(event.target.value)} maxLength={120} /><p className="mt-5 text-sm text-muted-foreground">Template: {record.selected_template} · Completion: {record.completion}%</p><Label className="mt-5 block" htmlFor="admin-cv-document">Structured CV data</Label><textarea id="admin-cv-document" className="mt-2 min-h-96 w-full resize-y rounded-md border border-input bg-background p-3 font-mono text-xs leading-5 outline-none focus:ring-2 focus:ring-ring" value={value} onChange={(event) => onChange(event.target.value)} spellCheck={false} /><Button className="mt-4 w-full" disabled={saving} onClick={onSave}><FilePenLine size={17} />{saving ? "Saving…" : "Save CV changes"}</Button></section>; }

function ImportDetail({ record, documentValue, confidenceValue, onDocumentChange, onConfidenceChange, saving, onSave, onDelete }: { record: AdminImport; documentValue: string; confidenceValue: string; onDocumentChange: (value: string) => void; onConfidenceChange: (value: string) => void; saving: boolean; onSave: () => void; onDelete: () => void }) { return <section className="border border-border bg-card p-5 shadow-card"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">Private resume review</p><h2 className="mt-2 break-all text-xl font-extrabold">{record.file_name}</h2><p className="mt-2 text-sm text-muted-foreground">{record.ownerName ?? "Unknown account"} · {record.status}</p></div><Button size="icon" variant="text" aria-label="Remove resume import" className="text-destructive hover:text-destructive" onClick={onDelete}><Trash2 size={17} /></Button></div><div className="mt-6 grid grid-cols-2 gap-2 text-xs">{Object.entries(record.confidence).map(([section, score]) => <div className="border border-border p-2" key={section}><p className="font-bold capitalize">{section}</p><p className="mt-1 text-muted-foreground">{score}% · {confidenceLabel(score)}</p></div>)}</div><Label className="mt-6 block" htmlFor="admin-import-document">Parsed sections</Label><textarea id="admin-import-document" className="mt-2 min-h-72 w-full resize-y rounded-md border border-input bg-background p-3 font-mono text-xs leading-5 outline-none focus:ring-2 focus:ring-ring" value={documentValue} onChange={(event) => onDocumentChange(event.target.value)} spellCheck={false} /><Label className="mt-5 block" htmlFor="admin-import-confidence">Section confidence</Label><textarea id="admin-import-confidence" className="mt-2 min-h-36 w-full resize-y rounded-md border border-input bg-background p-3 font-mono text-xs leading-5 outline-none focus:ring-2 focus:ring-ring" value={confidenceValue} onChange={(event) => onConfidenceChange(event.target.value)} spellCheck={false} /><Button className="mt-4 w-full" disabled={saving} onClick={onSave}><FilePenLine size={17} />{saving ? "Saving…" : "Save parsed resume"}</Button></section>; }