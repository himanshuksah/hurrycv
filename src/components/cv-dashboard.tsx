import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Archive, ArrowRight, CheckCircle2, Copy, Download, Eye, FilePlus2, Globe2, LoaderCircle, RotateCcw, Share2, Trash2, Upload } from "lucide-react";
import { useEffect, useState, type ChangeEvent } from "react";
import { toast } from "sonner";

import { WorkspaceHeader } from "@/components/cv-workspace";
import { ResumePreview } from "@/components/public-site";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cvLibraryFilterLabels, matchesCVLibraryFilter, type CVLibraryFilter } from "@/lib/cv-library-data";
import { addCVShareRecipient, archiveCV, createCV, deleteCV, duplicateCV, listCVShareRecipients, listCVs, publishCV, removeCVShareRecipient, restoreCV, unpublishCV, type CVShareRecipient } from "@/lib/cvs.functions";
import { setPendingResumeFile } from "@/lib/pending-resume-import";
import { validateResumeFile } from "@/lib/resume-import-data";
import { templates } from "@/lib/template-data";

type CVRow = Awaited<ReturnType<typeof listCVs>>[number];

export function DashboardPage({ openImport = false }: { openImport?: boolean }) {
  const navigate = useNavigate();
  const fetchCVs = useServerFn(listCVs);
  const copyCV = useServerFn(duplicateCV);
  const makeCV = useServerFn(createCV);
  const archive = useServerFn(archiveCV);
  const restore = useServerFn(restoreCV);
  const remove = useServerFn(deleteCV);
  const [filter, setFilter] = useState<CVLibraryFilter>("all");
  const [cvs, setCVs] = useState<CVRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [uploadOpen, setUploadOpen] = useState(openImport);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [creatingImport, setCreatingImport] = useState(false);

  const load = async () => {
    setLoading(true);
    try { setCVs(await fetchCVs({ data: { archive: "all" } })); }
    catch { toast.error("Your CV library could not be loaded."); }
    finally { setLoading(false); }
  };

  useEffect(() => { void load(); }, []);
  useEffect(() => { if (openImport) setUploadOpen(true); }, [openImport]);
  const shown = cvs.filter((cv) => matchesCVLibraryFilter(cv, filter));

  async function duplicate(id: string) {
    setBusyId(id);
    try {
      const copy = await copyCV({ data: { id } });
      toast.success("A new CV copy is ready.");
      await navigate({ to: "/cvs/$cvId/edit", params: { cvId: copy.id } });
    } catch { toast.error("This CV could not be duplicated."); }
    finally { setBusyId(null); }
  }

  async function changeArchive(id: string, archived: boolean) {
    setBusyId(id);
    try {
      if (archived) await restore({ data: { id } }); else await archive({ data: { id } });
      toast.success(archived ? "CV restored to your library." : "CV moved to archive.");
      await load();
    } catch { toast.error("This CV could not be updated."); }
    finally { setBusyId(null); }
  }

  async function permanentlyRemove() {
    if (!deleteId) return;
    setBusyId(deleteId);
    try { await remove({ data: { id: deleteId } }); setDeleteId(null); toast.success("CV permanently removed."); await load(); }
    catch (error) { toast.error(error instanceof Error ? error.message : "This CV could not be removed."); }
    finally { setBusyId(null); }
  }

  function chooseResume(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";
    if (!file) return;
    const issue = validateResumeFile(file);
    if (issue) { toast.error(issue); return; }
    setResumeFile(file);
  }

  async function startImport() {
    if (!resumeFile) return;
    setCreatingImport(true);
    try {
      setPendingResumeFile(resumeFile);
      const cv = await makeCV({ data: { title: resumeFile.name.replace(/\.(pdf|docx)$/i, "") || "Imported CV" } });
      await navigate({ to: "/cvs/$cvId/edit", params: { cvId: cv.id }, search: { import: true } });
    } catch { toast.error("Your imported CV workspace could not be created."); }
    finally { setCreatingImport(false); }
  }

  return <main className="workspace-page flex min-h-screen flex-col bg-surface">
    <WorkspaceHeader />
    <section className="border-b border-border bg-background"><div className="mx-auto flex max-w-7xl items-center gap-3 px-5 py-2.5 text-sm text-muted-foreground lg:px-8"><CheckCircle2 size={16} className="text-primary" /><span>Your changes save automatically.</span></div></section>
    <section className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 lg:px-8 lg:py-12">
      <section className="page-intro border-b border-border px-5 py-8 sm:px-7"><div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"><div className="min-w-0"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Resume builder</p><h1 className="mt-3 text-3xl font-extrabold tracking-normal sm:text-4xl">Your next opportunity starts here.</h1><p className="mt-3 max-w-xl leading-7 text-muted-foreground">Choose a design, add your details, and prepare a CV that is ready to send.</p></div><div className="grid shrink-0 gap-3 sm:flex sm:justify-end"><Button size="large" variant="outline" onClick={() => setUploadOpen(true)}><Upload size={18} />Upload your CV</Button><Button asChild size="large"><Link to="/cvs/new"><FilePlus2 size={18} />New CV</Link></Button></div></div></section>
      <section className="border-t border-border py-12"><div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end"><div className="min-w-0"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">My CVs</p><h2 className="mt-2 text-2xl font-extrabold">{cvLibraryFilterLabels[filter]}</h2><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Manage every CV from one place. Live CVs have a public link, drafts are still in progress, and archived CVs stay safely out of your active library.</p></div><div className="grid w-full grid-cols-2 rounded-md border border-border bg-card p-1 sm:flex lg:w-auto">{(["all", "live", "draft", "archived"] as CVLibraryFilter[]).map((option) => <Button key={option} className="flex-1 lg:flex-none" size="sm" variant={filter === option ? "primary" : "text"} onClick={() => setFilter(option)}>{option === "all" ? "All" : option === "archived" ? "Archive" : option === "live" ? "Live" : "Drafts"}</Button>)}</div></div>{loading ? <div className="mt-10 flex items-center gap-3 text-muted-foreground"><LoaderCircle className="animate-spin" size={20} />Loading your CVs…</div> : shown.length ? <div className="mt-6 grid gap-5 lg:grid-cols-2">{shown.map((cv) => <CVCard key={cv.id} cv={cv} busy={busyId === cv.id} onDuplicate={duplicate} onArchive={changeArchive} onDelete={setDeleteId} />)}</div> : <EmptyState filter={filter} />}</section>
    </section>
    <WorkspaceFooter />
    <UploadCVDialog open={uploadOpen} onOpenChange={setUploadOpen} file={resumeFile} creating={creatingImport} onChoose={chooseResume} onContinue={() => void startImport()} />
    <AlertDialog open={Boolean(deleteId)} onOpenChange={(open) => { if (!open) setDeleteId(null); }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete this CV permanently?</AlertDialogTitle><AlertDialogDescription>This CV will be permanently deleted and cannot be restored.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Keep CV</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" disabled={Boolean(busyId)} onClick={(event) => { event.preventDefault(); void permanentlyRemove(); }}>Delete CV</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </main>;
}

function WorkspaceFooter() { const currentYear = new Date().getUTCFullYear(); const copyrightYears = currentYear === 2026 ? "2026" : `2026 - ${currentYear}`; return <footer className="border-t border-border bg-background"><div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-5 py-7 text-center text-sm text-muted-foreground lg:px-8"><div className="flex flex-wrap justify-center gap-x-5 gap-y-2"><Link to="/privacy" className="hover:text-primary">Privacy</Link><Link to="/terms" className="hover:text-primary">Terms</Link><Link to="/contact" className="hover:text-primary">Contact</Link></div><p><Link to="/" className="font-semibold text-primary hover:underline">HurryCV</Link> Copyright © {copyrightYears} All Rights Reserved. Created with <span aria-label="love" role="img">❤️</span> By <a href="https://technicalhimanshu.in/" target="_blank" rel="noreferrer" className="font-semibold text-primary hover:underline">Technical Himanshu</a>.</p></div></footer>; }

function EmptyState({ filter }: { filter: CVLibraryFilter }) { const archived = filter === "archived"; const live = filter === "live"; return <div className="mt-8 border-y border-border bg-background px-5 py-14 text-center"><Archive className="mx-auto text-primary" size={28} /><h3 className="mt-4 text-xl font-extrabold">{archived ? "Your archive is clear." : live ? "No live CVs yet." : filter === "draft" ? "No drafts yet." : "Your CV library is ready."}</h3><p className="mx-auto mt-2 max-w-md leading-7 text-muted-foreground">{archived ? "Archived CVs stay available to restore whenever you need them." : live ? "Share a ready CV to create a link you can send to recruiters." : "Start with a professional template or a completely blank CV."}</p>{!archived && !live ? <div className="mt-6 flex justify-center"><Button asChild><Link to="/cvs/new">Create a CV</Link></Button></div> : null}</div>; }

function CVCard({ cv, busy, onDuplicate, onArchive, onDelete }: { cv: CVRow; busy: boolean; onDuplicate: (id: string) => Promise<void>; onArchive: (id: string, archived: boolean) => void; onDelete: (id: string) => void }) {
  const template = templates.find((item) => item.slug === cv.selected_template);
  const archived = Boolean(cv.archived_at);
  const live = cv.is_public && !archived;
  const ready = cv.completion >= 80;
  const status = archived ? "Archived" : live ? "Live" : ready ? "Ready" : "Draft";
  const primaryAction = archived ? <Button size="sm" variant="outline" disabled={busy} onClick={() => void onArchive(cv.id, true)}><RotateCcw size={15} />Unarchive</Button> : live ? <Button size="sm" asChild><Link to="/cv/$shareToken" params={{ shareToken: cv.share_token }}><Eye size={15} />Live preview</Link></Button> : <Button size="sm" asChild><Link to="/cvs/$cvId/edit" params={{ cvId: cv.id }}>{ready ? "Edit CV" : "Complete CV"}<ArrowRight size={15} /></Link></Button>;
  return <article className="grid overflow-hidden border border-border bg-card shadow-card sm:grid-cols-[13rem_minmax(0,1fr)]"><div className="flex flex-col border-b border-border bg-secondary p-3 sm:border-b-0 sm:border-r">{template ? <div className="mx-auto w-full max-w-48"><ResumePreview template={template} compact complete /></div> : <div className="grid min-h-48 place-items-center text-center text-sm text-muted-foreground">Template preview unavailable</div>}<div className="mt-3 flex justify-center">{primaryAction}</div></div><div className="min-w-0 p-5"><div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4"><div className="min-w-0"><p className="truncate text-xs font-bold uppercase tracking-[0.12em] text-primary">{cv.target_country ? `${cv.target_country} · ${cv.resume_convention}` : "Professional CV"}</p><h3 className="mt-2 truncate text-xl font-extrabold text-foreground">{cv.title}</h3><p className="mt-2 text-sm text-muted-foreground">Updated {new Date(cv.updated_at).toLocaleDateString()}</p></div><span className="shrink-0 border border-primary/25 bg-accent px-2 py-1 text-xs font-extrabold text-primary">{status}</span></div>{!archived ? <div className="mt-5"><div className="flex justify-between gap-3 text-xs font-semibold text-muted-foreground"><span>Completion</span><span>{ready ? "Ready to share" : "Keep building"}</span></div><div className="mt-2 h-1.5 overflow-hidden bg-secondary"><div className="h-full bg-primary transition-all" style={{ width: `${cv.completion}%` }} /></div></div> : null}<div className="mt-5 flex flex-wrap gap-2 border-b border-border pb-4">{!archived ? <><Button size="sm" variant="outline" asChild><Link to="/cvs/$cvId/edit" params={{ cvId: cv.id }}>{live ? "Edit CV" : ready ? "Edit CV" : "Complete CV"}</Link></Button><ShareCVDialog cv={cv} /><Button size="sm" variant="outline" disabled={busy} onClick={() => void onDuplicate(cv.id)}><Copy size={15} />Duplicate</Button></> : <Button size="sm" variant="outline" disabled={busy} onClick={() => void onArchive(cv.id, true)}><RotateCcw size={15} />Unarchive</Button>}</div><div className="mt-3 flex flex-wrap items-center gap-2">{!archived ? <Button size="sm" variant="text" disabled={busy} onClick={() => void onArchive(cv.id, false)}><Archive size={15} />Archive</Button> : null}<Button size="sm" variant="text" disabled={busy} className="text-destructive hover:text-destructive" onClick={() => onDelete(cv.id)}><Trash2 size={15} />Remove</Button></div></div></article>;
}

function UploadCVDialog({ open, onOpenChange, file, creating, onChoose, onContinue }: { open: boolean; onOpenChange: (open: boolean) => void; file: File | null; creating: boolean; onChoose: (event: ChangeEvent<HTMLInputElement>) => void; onContinue: () => void }) { return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent><DialogHeader><DialogTitle>Upload your current CV</DialogTitle><DialogDescription>Choose a PDF or DOCX up to 10 MB. You will review the extracted details and select a template in the editor.</DialogDescription></DialogHeader><div className="mt-3 border border-dashed border-primary/40 bg-accent/40 p-6 text-center"><Upload className="mx-auto text-primary" size={26} /><p className="mt-3 font-bold text-foreground">{file ? file.name : "Choose your CV file"}</p><p className="mt-1 text-sm text-muted-foreground">PDF or DOCX · stays private in your account</p><Button type="button" variant="outline" className="mt-5" onClick={() => document.getElementById("dashboard-resume-upload")?.click()}><Upload size={16} />{file ? "Choose another file" : "Choose file"}</Button><input id="dashboard-resume-upload" className="hidden" type="file" accept="application/pdf,.pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.docx" onChange={onChoose} /></div><DialogFooter><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button><Button type="button" disabled={!file || creating} onClick={onContinue}>{creating ? <LoaderCircle className="animate-spin" size={16} /> : <ArrowRight size={16} />}{creating ? "Preparing…" : "Upload & customize"}</Button></DialogFooter></DialogContent></Dialog>; }

function ShareCVDialog({ cv }: { cv: CVRow }) {
  const enableSharing = useServerFn(publishCV); const disableSharing = useServerFn(unpublishCV); const fetchRecipients = useServerFn(listCVShareRecipients); const addRecipient = useServerFn(addCVShareRecipient); const removeRecipient = useServerFn(removeCVShareRecipient);
  const [open, setOpen] = useState(false); const [isPublic, setIsPublic] = useState(cv.is_public); const [recipients, setRecipients] = useState<CVShareRecipient[]>([]); const [email, setEmail] = useState(""); const [busy, setBusy] = useState(false); const [shareLink, setShareLink] = useState("");
  useEffect(() => { setShareLink(`${window.location.origin}/cv/${cv.share_token}`); }, [cv.share_token]);
  async function loadRecipients() { try { setRecipients(await fetchRecipients({ data: { cvId: cv.id } })); } catch { toast.error("The email access list could not be loaded."); } }
  async function changePublic(next: boolean) { setBusy(true); try { await (next ? enableSharing({ data: { id: cv.id } }) : disableSharing({ data: { id: cv.id } })); setIsPublic(next); toast.success(next ? "Your public CV link is ready." : "Your CV is private again."); } catch (error) { toast.error(error instanceof Error ? error.message : "This CV could not be shared."); } finally { setBusy(false); } }
  async function copyLink() { try { await navigator.clipboard.writeText(shareLink); toast.success("CV link copied."); } catch { toast.error("The CV link could not be copied."); } }
  async function shareLinkToApp() { if (navigator.share) { try { await navigator.share({ title: cv.title, url: shareLink }); } catch { /* Sharing was cancelled. */ } return; } await copyLink(); }
  async function invite() { if (!email.trim()) return; setBusy(true); try { const recipient = await addRecipient({ data: { cvId: cv.id, email } }); setRecipients((current) => [...current, recipient]); setEmail(""); toast.success("Email access added."); } catch (error) { toast.error(error instanceof Error ? error.message : "This email could not be added."); } finally { setBusy(false); } }
  async function removeEmail(id: string) { setBusy(true); try { await removeRecipient({ data: { id } }); setRecipients((current) => current.filter((recipient) => recipient.id !== id)); toast.success("Email access removed."); } catch (error) { toast.error(error instanceof Error ? error.message : "This email could not be removed."); } finally { setBusy(false); } }
  return <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (next) void loadRecipients(); }}><Button size="sm" variant="outline" onClick={() => setOpen(true)}><Share2 size={15} />Share</Button><DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto"><DialogHeader><DialogTitle>Share {cv.title}</DialogTitle><DialogDescription>Keep your CV private, create a shareable link, or prepare a PDF attachment.</DialogDescription></DialogHeader><div className="mt-2 border-y border-border py-5"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-bold text-foreground">Public link</p><p className="mt-1 text-sm leading-6 text-muted-foreground">Anyone with this link can open your CV in any app or browser.</p></div><Button type="button" variant={isPublic ? "secondary" : "primary"} disabled={busy} onClick={() => void changePublic(!isPublic)}><Globe2 size={16} />{isPublic ? "Make private" : "Create link"}</Button></div>{isPublic ? <div className="mt-4 flex flex-col gap-2 sm:flex-row"><Input aria-label="Public CV link" readOnly value={shareLink} /><Button type="button" variant="outline" onClick={() => void copyLink()}><Copy size={16} />Copy</Button><Button type="button" onClick={() => void shareLinkToApp()}><Share2 size={16} />Share link</Button></div> : <div className="mt-4 border border-border bg-secondary/50 p-4"><p className="font-bold text-foreground">Share as a PDF attachment</p><p className="mt-1 text-sm leading-6 text-muted-foreground">Download the private PDF, then attach it in email, WhatsApp, or any application without publishing your CV.</p><Button className="mt-3" size="sm" variant="outline" asChild><Link to="/cvs/$cvId/edit" params={{ cvId: cv.id }}><Download size={16} />Open & download PDF</Link></Button></div>}</div><div><p className="font-bold text-foreground">Share by email</p><p className="mt-1 text-sm leading-6 text-muted-foreground">Only invited people signed in with the same email can open this CV.</p><div className="mt-4 flex flex-col gap-2 sm:flex-row"><Input type="email" aria-label="Invite email address" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="person@example.com" /><Button type="button" variant="outline" disabled={busy || !email.trim()} onClick={() => void invite()}><Share2 size={16} />Add email</Button></div>{recipients.length ? <div className="mt-4 grid gap-2">{recipients.map((recipient) => <div key={recipient.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border border-border bg-accent px-3 py-2"><span className="min-w-0 break-all text-sm font-semibold text-foreground">{recipient.recipient_email}</span><Button type="button" size="icon" variant="text" aria-label={`Remove ${recipient.recipient_email}`} disabled={busy} onClick={() => void removeEmail(recipient.id)}><Trash2 size={16} /></Button></div>)}</div> : null}</div></DialogContent></Dialog>;
}