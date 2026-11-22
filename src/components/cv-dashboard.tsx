import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Archive, ArrowRight, CheckCircle2, Copy, FilePlus2, FileText, Globe2, Layers3, LayoutTemplate, LoaderCircle, RotateCcw, Search, Share2, SlidersHorizontal, Trash2, Upload } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { WorkspaceHeader } from "@/components/cv-workspace";
import { ResumePreview } from "@/components/public-site";
import { addCVShareRecipient, archiveCV, deleteCV, duplicateCV, listCVShareRecipients, listCVs, publishCV, removeCVShareRecipient, restoreCV, unpublishCV, type CVShareRecipient } from "@/lib/cvs.functions";
import { templates } from "@/lib/template-data";

type View = "active" | "archived";
type CVRow = Awaited<ReturnType<typeof listCVs>>[number];

export function DashboardPage() {
  const navigate = useNavigate();
  const fetchCVs = useServerFn(listCVs);
  const copyCV = useServerFn(duplicateCV);
  const archive = useServerFn(archiveCV);
  const restore = useServerFn(restoreCV);
  const remove = useServerFn(deleteCV);
  const [view, setView] = useState<View>("active");
  const [cvs, setCVs] = useState<CVRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const featuredTemplate = templates.find((template) => template.slug === "atlas");

  const load = async (nextView = view) => {
    setLoading(true);
    try {
      setCVs(await fetchCVs({ data: { archive: nextView } }));
    } catch {
      toast.error("Your CV library could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(view); }, [view]);

  const countries = useMemo(() => [...new Set(cvs.map((cv) => cv.target_country).filter(Boolean))].sort(), [cvs]);
  const shown = cvs.filter((cv) => (country === "all" || cv.target_country === country) && `${cv.title} ${cv.target_country}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  async function duplicate(id: string) {
    setBusyId(id);
    try {
      const copy = await copyCV({ data: { id } });
      toast.success("A new CV copy is ready.");
      await navigate({ to: "/cvs/$cvId/edit", params: { cvId: copy.id } });
    } catch {
      toast.error("This CV could not be duplicated.");
    } finally {
      setBusyId(null);
    }
  }

  async function changeArchive(id: string, archived: boolean) {
    setBusyId(id);
    try {
      if (archived) await restore({ data: { id } }); else await archive({ data: { id } });
      toast.success(archived ? "CV restored to your library." : "CV moved to archive.");
      await load();
    } catch {
      toast.error("This CV could not be updated.");
    } finally {
      setBusyId(null);
    }
  }

  async function permanentlyRemove() {
    if (!deleteId) return;
    setBusyId(deleteId);
    try {
      await remove({ data: { id: deleteId } });
      setDeleteId(null);
      toast.success("CV permanently removed.");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "This CV could not be removed.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="flex min-h-screen flex-col bg-secondary">
      <WorkspaceHeader />
      <section className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-5 py-2.5 text-sm text-muted-foreground lg:px-8"><CheckCircle2 size={16} className="text-primary" /><span>Your changes save automatically.</span></div>
      </section>

      <section className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 lg:px-8 lg:py-12">
        <section className="border-b border-border pb-10">
          <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <div className="min-w-0"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Resume builder</p><h1 className="mt-3 text-3xl font-extrabold tracking-normal sm:text-4xl">Your next opportunity starts here.</h1><p className="mt-3 max-w-xl leading-7 text-muted-foreground">Choose a polished design, add your details, and prepare a CV that is ready to send.</p></div>
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-end"><Button asChild size="large" variant="outline" className="shrink-0"><Link to="/cvs/new" search={{ import: true }}><Upload size={18} />Upload your CV</Link></Button><Button asChild size="large" className="shrink-0"><Link to="/templates"><FilePlus2 size={18} />New CV</Link></Button></div>
          </div>
        </section>

        <section className="py-10">
          <div className="flex items-center justify-between gap-4"><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Start with a design</p><h2 className="mt-2 text-2xl font-extrabold">Sample templates</h2></div><Button asChild variant="text" size="sm" className="shrink-0"><Link to="/templates">See all <ArrowRight size={16} /></Link></Button></div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Link to="/cvs/new" className="group grid min-h-72 place-items-center border border-dashed border-border bg-card p-5 text-center transition hover:border-primary hover:bg-accent"><div><span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-accent text-primary transition group-hover:bg-primary group-hover:text-primary-foreground"><FilePlus2 size={20} /></span><p className="mt-4 font-bold">Create blank CV</p><p className="mt-2 text-sm leading-6 text-muted-foreground">Start from a clean page.</p></div></Link>
            {templates.slice(0, 4).map((template) => <TemplateShelfCard key={template.slug} slug={template.slug} name={template.name} template={template} />)}
          </div>
        </section>

        <section className="border-t border-border py-10">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div className="min-w-0"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">My CVs</p><h2 className="mt-2 text-2xl font-extrabold">{view === "active" ? "Your drafts" : "Archived CVs"}</h2><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">{view === "active" ? "Pick up where you left off, or keep a copy safely in your archive." : "Restore a CV whenever you need it again."}</p></div>
            <div className="flex w-full rounded-md border border-border bg-card p-1 lg:w-auto"><Button className="flex-1 lg:flex-none" size="sm" variant={view === "active" ? "primary" : "text"} onClick={() => setView("active")}>Drafts</Button><Button className="flex-1 lg:flex-none" size="sm" variant={view === "archived" ? "primary" : "text"} onClick={() => setView("archived")}>Archive</Button></div>
          </div>
          {cvs.length || query || country !== "all" ? <div className="mt-6 grid gap-3 border border-border bg-card p-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"><div className="relative min-w-0"><Search className="pointer-events-none absolute left-3 top-2.5 text-muted-foreground" size={16} /><Input aria-label="Search CVs" className="pl-9" placeholder="Search by CV name or country" value={query} onChange={(event) => setQuery(event.target.value)} /></div><label className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 text-sm font-semibold text-muted-foreground"><SlidersHorizontal size={16} className="shrink-0 text-primary" /><select aria-label="Filter by target country" className="h-10 min-w-0 rounded-md border border-input bg-background px-3 text-sm font-normal text-foreground" value={country} onChange={(event) => setCountry(event.target.value)}><option value="all">All countries</option>{countries.map((name) => <option key={name} value={name}>{name}</option>)}</select></label></div> : null}
          {loading ? <div className="mt-10 flex items-center gap-3 text-muted-foreground"><LoaderCircle className="animate-spin" size={20} />Loading your CVs…</div> : shown.length ? <div className="mt-6 grid gap-5 lg:grid-cols-2">{shown.map((cv) => <CVCard key={cv.id} cv={cv} archived={view === "archived"} busy={busyId === cv.id} onDuplicate={duplicate} onArchive={changeArchive} onDelete={setDeleteId} />)}</div> : <EmptyState archived={view === "archived"} filtered={Boolean(query || country !== "all")} />}
        </section>
      </section>

      <WorkspaceFooter />

      <AlertDialog open={Boolean(deleteId)} onOpenChange={(open) => { if (!open) setDeleteId(null); }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete this CV permanently?</AlertDialogTitle><AlertDialogDescription>This CV will be permanently deleted and cannot be restored.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Keep CV</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" disabled={Boolean(busyId)} onClick={(event) => { event.preventDefault(); void permanentlyRemove(); }}>Delete CV</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    </main>
  );
}

function TemplateShelfCard({ slug, name, template }: { slug: string; name: string; template: (typeof templates)[number] }) { return <Link to="/cvs/new" search={{ template: slug }} className="group overflow-hidden border border-border bg-card shadow-card transition hover:-translate-y-1 hover:border-primary"><div className="bg-secondary p-3"><ResumePreview template={template} compact complete /></div><div className="flex items-center justify-between gap-3 p-4"><div className="min-w-0"><p className="truncate font-bold">{name}</p><p className="mt-1 text-sm text-muted-foreground">Use this layout</p></div><LayoutTemplate size={18} className="shrink-0 text-primary" /></div></Link>; }

function WorkspaceFooter() { const currentYear = new Date().getUTCFullYear(); const copyrightYears = currentYear === 2026 ? "2026" : `2026 - ${currentYear}`; return <footer className="border-t border-border bg-background"><div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-5 py-7 text-center text-sm text-muted-foreground lg:px-8"><div className="flex flex-wrap justify-center gap-x-5 gap-y-2"><Link to="/privacy" className="hover:text-primary">Privacy</Link><Link to="/terms" className="hover:text-primary">Terms</Link><Link to="/contact" className="hover:text-primary">Contact</Link></div><p><Link to="/" className="font-semibold text-primary hover:underline">HurryCV</Link> Copyright © {copyrightYears} All Rights Reserved. Created with <span aria-label="love" role="img">❤️</span> By <a href="https://technicalhimanshu.in/" target="_blank" rel="noreferrer" className="font-semibold text-primary hover:underline">Technical Himanshu</a>.</p></div></footer>; }

function EmptyState({ archived, filtered }: { archived: boolean; filtered: boolean }) { return <div className="mt-8 border-y border-border bg-background px-5 py-14 text-center"><Archive className="mx-auto text-primary" size={28} /><h3 className="mt-4 text-xl font-extrabold">{archived ? "Your archive is clear." : filtered ? "No CVs match these filters." : "Your first CV starts here."}</h3><p className="mx-auto mt-2 max-w-md leading-7 text-muted-foreground">{archived ? "Archived CVs stay available to restore whenever you need them." : filtered ? "Try a different search or remove a filter to see more CVs." : "Select a professional template or start from a clean page, then make every section your own."}</p>{!archived && !filtered ? <div className="mt-6 flex justify-center"><Button asChild><Link to="/templates"><Layers3 size={17} />Choose a template</Link></Button></div> : null}</div>; }

function CVCard({ cv, archived, busy, onDuplicate, onArchive, onDelete }: { cv: CVRow; archived: boolean; busy: boolean; onDuplicate: (id: string) => Promise<void>; onArchive: (id: string, archived: boolean) => void; onDelete: (id: string) => void }) { const template = templates.find((item) => item.slug === cv.selected_template); return <article className="grid overflow-hidden border border-border bg-card shadow-card sm:grid-cols-[13rem_minmax(0,1fr)]"><div className="border-b border-border bg-secondary p-3 sm:border-b-0 sm:border-r">{template ? <div className="mx-auto w-full max-w-48"><ResumePreview template={template} compact complete /></div> : <div className="grid min-h-48 place-items-center text-center text-sm text-muted-foreground">Template preview unavailable</div>}</div><div className="min-w-0 p-5"><div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4"><div className="min-w-0"><p className="truncate text-xs font-bold uppercase tracking-[0.12em] text-primary">{cv.target_country ? `${cv.target_country} · ${cv.resume_convention}` : "Professional CV"}</p><h3 className="mt-2 truncate text-xl font-extrabold text-foreground">{cv.title}</h3><p className="mt-2 text-sm text-muted-foreground">Updated {new Date(cv.updated_at).toLocaleDateString()}</p></div><span className="shrink-0 text-xl font-extrabold text-primary">{cv.completion}%</span></div><div className="mt-5"><div className="flex justify-between gap-3 text-xs font-semibold text-muted-foreground"><span>Completion</span><span>{cv.completion >= 80 ? "Ready to review" : "Keep building"}</span></div><div className="mt-2 h-1.5 overflow-hidden bg-secondary"><div className="h-full bg-primary transition-all" style={{ width: `${cv.completion}%` }} /></div></div><div className="mt-5 flex flex-wrap gap-2 border-b border-border pb-4">{!archived ? <Button size="sm" asChild><Link to="/cvs/$cvId/edit" params={{ cvId: cv.id }}>Continue <ArrowRight size={15} /></Link></Button> : null}{!archived ? <Button size="sm" variant="outline" disabled={busy} onClick={() => void onDuplicate(cv.id)}><Copy size={15} />Duplicate</Button> : null}{!archived ? <ShareCVDialog cv={cv} /> : null}</div><div className="mt-3 flex flex-wrap items-center gap-2"> <Button size="sm" variant="text" disabled={busy} onClick={() => void onArchive(cv.id, archived)}>{archived ? <><RotateCcw size={15} />Restore</> : <><Archive size={15} />Archive</>}</Button><Button size="sm" variant="text" disabled={busy} className="text-destructive hover:text-destructive" onClick={() => onDelete(cv.id)}><Trash2 size={15} />Remove</Button></div></div></article>; }

function ShareCVDialog({ cv }: { cv: CVRow }) {
  const enableSharing = useServerFn(publishCV);
  const disableSharing = useServerFn(unpublishCV);
  const fetchRecipients = useServerFn(listCVShareRecipients);
  const addRecipient = useServerFn(addCVShareRecipient);
  const removeRecipient = useServerFn(removeCVShareRecipient);
  const [open, setOpen] = useState(false);
  const [isPublic, setIsPublic] = useState(cv.is_public);
  const [recipients, setRecipients] = useState<CVShareRecipient[]>([]);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [shareLink, setShareLink] = useState("");

  useEffect(() => { setShareLink(`${window.location.origin}/cv/${cv.share_token}`); }, [cv.share_token]);

  async function loadRecipients() {
    try { setRecipients(await fetchRecipients({ data: { cvId: cv.id } })); } catch { toast.error("The email access list could not be loaded."); }
  }

  async function changePublic(next: boolean) {
    setBusy(true);
    try {
      await (next ? enableSharing({ data: { id: cv.id } }) : disableSharing({ data: { id: cv.id } }));
      setIsPublic(next);
      toast.success(next ? "Your public CV link is ready." : "Your CV is private again.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "This CV could not be shared."); } finally { setBusy(false); }
  }

  async function copyLink() {
    try { await navigator.clipboard.writeText(shareLink); toast.success("CV link copied."); } catch { toast.error("The CV link could not be copied."); }
  }

  async function invite() {
    if (!email.trim()) return;
    setBusy(true);
    try {
      const recipient = await addRecipient({ data: { cvId: cv.id, email } });
      setRecipients((current) => [...current, recipient]);
      setEmail("");
      toast.success("Email access added.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "This email could not be added."); } finally { setBusy(false); }
  }

  async function removeEmail(id: string) {
    setBusy(true);
    try {
      await removeRecipient({ data: { id } });
      setRecipients((current) => current.filter((recipient) => recipient.id !== id));
      toast.success("Email access removed.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "This email could not be removed."); } finally { setBusy(false); }
  }

  return <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (next) void loadRecipients(); }}><DialogTrigger asChild><Button size="sm" variant="outline"><Share2 size={15} />Share</Button></DialogTrigger><DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto"><DialogHeader><DialogTitle>Share {cv.title}</DialogTitle><DialogDescription>Choose who can view this CV. It remains private unless you turn on a public link or add an email address.</DialogDescription></DialogHeader><div className="mt-2 border-y border-border py-5"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-bold text-foreground">Public link</p><p className="mt-1 text-sm leading-6 text-muted-foreground">Anyone with this private link can view the CV.</p></div><Button type="button" variant={isPublic ? "secondary" : "primary"} disabled={busy} onClick={() => void changePublic(!isPublic)}><Globe2 size={16} />{isPublic ? "Make private" : "Create link"}</Button></div>{isPublic ? <div className="mt-4 flex flex-col gap-2 sm:flex-row"><Input aria-label="Public CV link" readOnly value={shareLink} /><Button type="button" variant="outline" onClick={() => void copyLink()}><Copy size={16} />Copy</Button></div> : null}</div><div><p className="font-bold text-foreground">Share by email</p><p className="mt-1 text-sm leading-6 text-muted-foreground">Only invited people signed in with the same email can open this CV.</p><div className="mt-4 flex flex-col gap-2 sm:flex-row"><Input type="email" aria-label="Invite email address" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="person@example.com" /><Button type="button" variant="outline" disabled={busy || !email.trim()} onClick={() => void invite()}><Share2 size={16} />Add email</Button></div>{recipients.length ? <div className="mt-4 grid gap-2">{recipients.map((recipient) => <div key={recipient.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border border-border bg-accent px-3 py-2"><span className="min-w-0 break-all text-sm font-semibold text-foreground">{recipient.recipient_email}</span><Button type="button" size="icon" variant="text" aria-label={`Remove ${recipient.recipient_email}`} disabled={busy} onClick={() => void removeEmail(recipient.id)}><Trash2 size={16} /></Button></div>)}</div> : null}</div></DialogContent></Dialog>;
}