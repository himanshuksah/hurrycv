import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Archive, ArrowRight, Copy, FilePlus2, FileText, LoaderCircle, RotateCcw, Search, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WorkspaceHeader } from "@/components/cv-workspace";
import { ResumePreview, TemplateCard } from "@/components/public-site";
import { cvDeleteConfirmation } from "@/lib/cv-data";
import { archiveCV, deleteCV, duplicateCV, listCVs, restoreCV } from "@/lib/cvs.functions";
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
  const [confirmation, setConfirmation] = useState("");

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
  const average = cvs.length ? Math.round(cvs.reduce((total, cv) => total + cv.completion, 0) / cvs.length) : 0;
  const ready = cvs.filter((cv) => cv.completion >= 80).length;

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
      await remove({ data: { id: deleteId, confirmation } });
      setDeleteId(null);
      setConfirmation("");
      toast.success("CV permanently removed.");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "This CV could not be removed.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="min-h-screen bg-secondary">
      <WorkspaceHeader />
      <section className="border-b border-border bg-background">
        <div className="border-b border-border bg-secondary"><div className="mx-auto flex max-w-7xl items-center gap-3 px-5 py-3 text-sm text-muted-foreground lg:px-8"><Sparkles size={16} className="text-primary" /><span>Keep your CV current for every opportunity. Your changes save automatically.</span></div></div>
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 lg:grid-cols-[1.25fr_0.75fr] lg:px-8 lg:py-14">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">CV builder</p>
            <h1 className="mt-3 max-w-2xl text-4xl font-extrabold tracking-normal sm:text-5xl">Create a CV that feels ready to send.</h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">Start from a polished template or a clean page, then tailor every section for the role you want.</p>
            <div className="mt-7 flex flex-wrap gap-3"><Button asChild size="large"><Link to="/cvs/new"><FilePlus2 size={18} />Create a CV</Link></Button><Button asChild size="large" variant="secondary"><Link to="/templates">Browse templates <ArrowRight size={18} /></Link></Button></div>
          </div>
          <div className="grid content-start gap-3 sm:grid-cols-3 lg:grid-cols-1">
            <Metric label={view === "active" ? "Active CVs" : "Archived CVs"} value={cvs.length} icon={<FileText size={19} />} />
            <Metric label="Average completion" value={`${average}%`} icon={<Sparkles size={19} />} />
            <Metric label="Ready to send" value={ready} icon={<ArrowRight size={19} />} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-12">
        {view === "active" ? <section className="border-b border-border pb-10"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Start here</p><h2 className="mt-2 text-2xl font-extrabold">Choose a template or begin with a blank CV.</h2><p className="mt-2 max-w-2xl leading-7 text-muted-foreground">Your content stays editable, so you can change direction whenever you need.</p></div><Button asChild variant="text"><Link to="/templates">See all templates <ArrowRight size={16} /></Link></Button></div><div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"><Button asChild variant="secondary" className="h-auto min-h-72 justify-center border-dashed bg-card p-6 text-center hover:bg-accent"><Link to="/cvs/new"><span className="grid justify-items-center"><span className="grid h-12 w-12 place-items-center rounded-full bg-accent text-primary"><FilePlus2 size={23} /></span><span className="mt-5 font-extrabold">Create blank CV</span><span className="mt-2 text-sm font-normal leading-6 text-muted-foreground">Start with your own structure.</span></span></Link></Button>{templates.slice(0, 3).map((template) => <TemplateCard template={template} key={template.slug} />)}</div></section> : null}
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
          <div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Your library</p><h2 className="mt-2 text-2xl font-extrabold">{view === "active" ? "Your CVs" : "Archived CVs"}</h2></div>
          <div className="flex flex-wrap gap-2"><Button size="sm" variant={view === "active" ? "secondary" : "text"} onClick={() => setView("active")}>Active</Button><Button size="sm" variant={view === "archived" ? "secondary" : "text"} onClick={() => setView("archived")}>Archive</Button></div>
        </div>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end"><div className="relative"><Search className="pointer-events-none absolute left-3 top-2.5 text-muted-foreground" size={16} /><Input aria-label="Search CVs" className="pl-9 sm:w-64" placeholder="Search your CVs" value={query} onChange={(event) => setQuery(event.target.value)} /></div><select aria-label="Filter by target country" className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground" value={country} onChange={(event) => setCountry(event.target.value)}><option value="all">All countries</option>{countries.map((name) => <option key={name} value={name}>{name}</option>)}</select></div>

        {loading ? <div className="mt-10 flex items-center gap-3 text-muted-foreground"><LoaderCircle className="animate-spin" size={20} />Loading your CVs…</div> : shown.length ? <div className="mt-7 grid gap-4 lg:grid-cols-2">{shown.map((cv) => <CVCard key={cv.id} cv={cv} archived={view === "archived"} busy={busyId === cv.id} onDuplicate={duplicate} onArchive={changeArchive} onDelete={(id) => { setDeleteId(id); setConfirmation(""); }} />)}</div> : <EmptyState archived={view === "archived"} filtered={Boolean(query || country !== "all")} />}
      </section>

      <AlertDialog open={Boolean(deleteId)} onOpenChange={(open) => { if (!open) { setDeleteId(null); setConfirmation(""); } }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Permanently remove this CV?</AlertDialogTitle><AlertDialogDescription>This cannot be undone. Type {cvDeleteConfirmation} to confirm.</AlertDialogDescription></AlertDialogHeader><div><Label htmlFor="cv-delete-confirmation">Confirmation</Label><Input id="cv-delete-confirmation" className="mt-2" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="off" /></div><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" disabled={confirmation.trim() !== cvDeleteConfirmation || Boolean(busyId)} onClick={(event) => { event.preventDefault(); void permanentlyRemove(); }}>Remove CV</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    </main>
  );
}

function Metric({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) { return <div className="border-l-2 border-primary bg-card px-5 py-4"><div className="flex items-center justify-between gap-3 text-primary"><p className="text-sm font-semibold text-muted-foreground">{label}</p>{icon}</div><p className="mt-2 text-3xl font-extrabold text-foreground">{value}</p></div>; }

function EmptyState({ archived, filtered }: { archived: boolean; filtered: boolean }) { return <div className="mt-8 border-y border-border py-16 text-center"><Archive className="mx-auto text-primary" size={28} /><h3 className="mt-4 text-xl font-extrabold">{archived ? "Your archive is clear." : filtered ? "No CVs match these filters." : "Your first CV starts here."}</h3><p className="mx-auto mt-2 max-w-md leading-7 text-muted-foreground">{archived ? "Archived CVs stay available to restore whenever you need them." : filtered ? "Try a different search or remove a filter to see more CVs." : "Start with a template or a clean page, then make each section your own."}</p>{!archived && !filtered ? <Button className="mt-6" asChild><Link to="/cvs/new"><FilePlus2 size={17} />Create my CV</Link></Button> : null}</div>; }

function CVCard({ cv, archived, busy, onDuplicate, onArchive, onDelete }: { cv: CVRow; archived: boolean; busy: boolean; onDuplicate: (id: string) => Promise<void>; onArchive: (id: string, archived: boolean) => void; onDelete: (id: string) => void }) { const template = templates.find((item) => item.slug === cv.selected_template); return <article className="overflow-hidden border border-border bg-card shadow-card"><div className="border-b border-border bg-secondary p-3">{template ? <ResumePreview template={template} compact /> : <div className="grid min-h-48 place-items-center text-sm text-muted-foreground">Template preview unavailable</div>}</div><div className="p-5"><div className="flex items-start justify-between gap-5"><div><p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">{cv.target_country ? `${cv.target_country} · ${cv.resume_convention}` : "Professional CV"}</p><h3 className="mt-2 text-xl font-extrabold text-foreground">{cv.title}</h3><p className="mt-2 text-sm text-muted-foreground">Last updated {new Date(cv.updated_at).toLocaleDateString()}</p></div><span className="shrink-0 text-2xl font-extrabold text-primary">{cv.completion}%</span></div><div className="mt-6"><div className="flex justify-between text-xs font-semibold text-muted-foreground"><span>Completion</span><span>{cv.completion >= 80 ? "Ready to review" : "Keep building"}</span></div><div className="mt-2 h-2 overflow-hidden bg-secondary"><div className="h-full bg-primary transition-all" style={{ width: `${cv.completion}%` }} /></div></div><div className="mt-6 flex flex-wrap gap-2">{!archived ? <Button size="sm" asChild><Link to="/cvs/$cvId/edit" params={{ cvId: cv.id }}>Continue <ArrowRight size={15} /></Link></Button> : null}{!archived ? <Button size="sm" variant="outline" disabled={busy} onClick={() => void onDuplicate(cv.id)}><Copy size={15} />Duplicate</Button> : null}<Button size="sm" variant="text" disabled={busy} onClick={() => void onArchive(cv.id, archived)}>{archived ? <><RotateCcw size={15} />Restore</> : <><Archive size={15} />Archive</>}</Button>{archived ? <Button size="sm" variant="text" disabled={busy} className="text-destructive hover:text-destructive" onClick={() => onDelete(cv.id)}><Trash2 size={15} />Remove</Button> : null}</div></div></article>; }