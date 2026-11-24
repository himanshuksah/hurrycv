import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, FileSearch, LoaderCircle, UploadCloud } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { cvSectionKeys, type CVDocument, type CVSectionKey } from "@/lib/cv-data";
import { confidenceLabel, hasImportedSection, mergeImportedSections, validateResumeFile } from "@/lib/resume-import-data";
import { createResumeImport, latestResumeImport, parseResumeImport, type ResumeImportRecord } from "@/lib/resume-imports.functions";

const labels: Record<CVSectionKey, string> = { personal: "Personal details", summary: "Professional summary", experience: "Experience", education: "Education", skills: "Skills", projects: "Projects", certifications: "Certifications", languages: "Languages", awards: "Awards", volunteering: "Volunteer experience", publications: "Publications", references: "References", interests: "Interests", customSections: "Custom sections" };

export function ResumeImportPanel({ cvId, currentDocument, onApply, initialFile }: { cvId: string; currentDocument: CVDocument; onApply: (document: CVDocument) => void; initialFile?: File | null }) {
  const createImport = useServerFn(createResumeImport);
  const fetchLatest = useServerFn(latestResumeImport);
  const parseImport = useServerFn(parseResumeImport);
  const [record, setRecord] = useState<ResumeImportRecord | null>(null);
  const [selected, setSelected] = useState<CVSectionKey[]>([]);
  const [processing, setProcessing] = useState(false);
  const initialImportStarted = useRef(false);

  useEffect(() => { void fetchLatest({ data: { cvId } }).then(setRecord).catch(() => undefined); }, [cvId, fetchLatest]);
  const available = useMemo(() => record?.document ? cvSectionKeys.filter((section) => hasImportedSection(record.document as CVDocument, section)) : [], [record]);
  useEffect(() => { if (record?.document) setSelected(available); }, [record, available]);

  async function importResume(file: File) {
    if (!file) return;
    const issue = validateResumeFile(file);
    if (issue) { toast.error(issue); return; }
    setProcessing(true);
    try {
      const { extractResumeContent } = await import("@/lib/resume-file-reader");
      const extracted = await extractResumeContent(file);
      if (!extracted.text && extracted.images.length === 0) throw new Error("No readable content was found in this file.");
      const { data: identity, error: identityError } = await supabase.auth.getUser();
      const user = identity.user;
      if (identityError || !user) throw new Error("Please sign in again to import a resume.");
      const type = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf") ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
      const extension = type === "application/pdf" ? "pdf" : "docx";
      const path = `${user.id}/${cvId}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from("resume-imports").upload(path, file, { contentType: type, upsert: false });
      if (uploadError) throw uploadError;
      const uploaded = await createImport({ data: { cvId, fileName: file.name, filePath: path, fileType: type, fileSize: file.size } });
      setRecord(uploaded);
      const parsed = await parseImport({ data: { importId: uploaded.id, cvId, extractedText: extracted.text, images: extracted.images, usedOCR: extracted.usedOCR } });
      setRecord(parsed);
      toast.success("Your resume is ready to review.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Your resume could not be imported.");
    } finally { setProcessing(false); }
  }

  async function chooseResume(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) await importResume(file);
  }

  useEffect(() => {
    if (!initialFile || initialImportStarted.current) return;
    initialImportStarted.current = true;
    void importResume(initialFile);
  }, [initialFile]);

  function toggle(section: CVSectionKey, checked: boolean) {
    setSelected((current) => checked ? [...current, section] : current.filter((item) => item !== section));
  }

  function apply() {
    if (!record?.document || selected.length === 0) return;
    onApply(mergeImportedSections(currentDocument, record.document, selected));
    toast.success("Selected resume details added to your CV.");
  }

  return <section className="mt-10 border-t border-border pt-7"><div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-accent text-primary"><FileSearch size={20} /></span><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Resume import</p><h2 className="mt-1 text-xl font-extrabold">Bring an existing resume into this CV.</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">PDF and DOCX files up to 10 MB stay private. Review each section before it changes your CV.</p></div></div><div className="mt-5 flex flex-wrap gap-2"><Button type="button" variant="outline" disabled={processing} onClick={() => document.getElementById(`resume-import-${cvId}`)?.click()}>{processing ? <LoaderCircle className="animate-spin" size={17} /> : <UploadCloud size={17} />}{processing ? "Reading resume…" : "Upload resume"}</Button><input id={`resume-import-${cvId}`} className="hidden" type="file" accept="application/pdf,.pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.docx" onChange={chooseResume} /></div>{record?.status === "failed" ? <p className="mt-4 text-sm text-destructive">{record.error ?? "This resume could not be analysed."}</p> : null}{record?.status === "ready" && record.document ? <div className="mt-6 border border-border bg-secondary/40 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-bold text-foreground">Review {record.fileName}</p><p className="mt-1 text-sm text-muted-foreground">Select only the sections you want to add. Personal details and summary replace those sections; other details are added to what is already here.</p></div><span className="inline-flex items-center gap-1.5 text-sm font-bold text-primary"><CheckCircle2 size={17} />Ready to review</span></div><div className="mt-5 grid gap-2 sm:grid-cols-2">{available.map((section) => <label key={section} className="flex cursor-pointer items-center justify-between gap-3 border border-border bg-card px-3 py-3"><span className="flex items-center gap-3"><Checkbox checked={selected.includes(section)} onCheckedChange={(checked) => toggle(section, checked === true)} /><span className="text-sm font-semibold">{labels[section]}</span></span><span className="text-xs font-bold text-muted-foreground">{confidenceLabel(record.confidence[section])} · {record.confidence[section]}%</span></label>)}</div>{available.length ? <Button type="button" className="mt-5" onClick={apply} disabled={selected.length === 0}>Add selected sections</Button> : <p className="mt-4 text-sm text-muted-foreground">No usable CV sections were found. Upload a clearer resume or enter your details manually.</p>}</div> : null}</section>;
}