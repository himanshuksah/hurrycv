import { Download, FileWarning, LoaderCircle } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { createPortal } from "react-dom";
import { useEffect, useMemo, useState } from "react";

import { AppHeader } from "@/components/app-header";
import { CVDocumentPreview } from "@/components/cv-document";
import { Footer } from "@/components/public-site";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { pageSizeLabel, pdfFilename, printPageSize } from "@/lib/pdf-data";
import { templates } from "@/lib/template-data";
import { getEmailSharedCV } from "@/lib/public-cv.functions";

export type PublicCV = {
  title: string;
  selected_template: string;
  share_token: string;
  photoUrl: string | null;
  document: Parameters<typeof CVDocumentPreview>[0]["document"];
};

export function PublicCVPage({ cv, shareToken }: { cv: PublicCV | null; shareToken: string }) {
  const fetchEmailSharedCV = useServerFn(getEmailSharedCV);
  const [emailSharedCV, setEmailSharedCV] = useState<PublicCV | null>(cv);
  const [printing, setPrinting] = useState(false);
  const [printReady, setPrintReady] = useState(false);
  const accessibleCV = cv ?? emailSharedCV;
  const template = useMemo(() => accessibleCV ? templates.find((item) => item.slug === accessibleCV.selected_template) ?? null : null, [accessibleCV]);

  useEffect(() => { setPrintReady(true); }, []);
  useEffect(() => {
    if (cv) { setEmailSharedCV(cv); return; }
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (!data.user) return null;
      return fetchEmailSharedCV({ data: { shareToken } });
    }).then((shared) => {
      if (active && shared) setEmailSharedCV(shared);
    }).catch(() => undefined);
    return () => { active = false; };
  }, [cv, fetchEmailSharedCV, shareToken]);

  async function downloadPDF() {
    if (!accessibleCV || !template) return;
    setPrinting(true);
    const previousTitle = window.document.title;
    const printStyle = window.document.createElement("style");
    const cleanup = () => {
      printStyle.remove();
      window.document.title = previousTitle;
      setPrinting(false);
    };
    try {
      printStyle.textContent = `@media print { @page { size: ${printPageSize(accessibleCV.document.design.pageSize)}; margin: 12mm; } }`;
      window.document.head.appendChild(printStyle);
      window.document.title = pdfFilename(accessibleCV.title).replace(/\.pdf$/i, "");
      await window.document.fonts?.ready;
      const images = Array.from(window.document.querySelectorAll<HTMLImageElement>("#cv-public-print-root img"));
      await Promise.all(images.map((image) => image.complete ? Promise.resolve() : new Promise<void>((resolve) => { image.addEventListener("load", () => resolve(), { once: true }); image.addEventListener("error", () => resolve(), { once: true }); })));
      window.addEventListener("afterprint", cleanup, { once: true });
      window.print();
      window.setTimeout(cleanup, 60_000);
    } catch {
      cleanup();
    }
  }

  if (!accessibleCV || !template) return <UnavailableCVPage />;
  const printDocument = printReady ? createPortal(<div id="cv-public-print-root" className="cv-print-portal"><CVDocumentPreview template={template} document={accessibleCV.document} photoUrl={accessibleCV.photoUrl} /></div>, window.document.body) : null;

  return <div className="min-h-screen bg-secondary text-foreground"><AppHeader variant="public" /><main><section className="border-b border-border bg-background"><div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-10 sm:flex-row sm:items-end sm:justify-between lg:px-8"><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Shared CV</p><h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{accessibleCV.title}</h1><p className="mt-3 text-sm text-muted-foreground">{pageSizeLabel(accessibleCV.document.design.pageSize)} · Ready to view or save</p></div><Button type="button" size="large" disabled={printing} onClick={() => void downloadPDF()}>{printing ? <LoaderCircle className="animate-spin" size={18} /> : <Download size={18} />}{printing ? "Preparing…" : "Download PDF"}</Button></div></section><section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"><CVDocumentPreview template={template} document={accessibleCV.document} photoUrl={accessibleCV.photoUrl} previewMode /></section></main><Footer />{printDocument}</div>;
}

function UnavailableCVPage() {
  return <div className="flex min-h-screen flex-col bg-secondary text-foreground"><AppHeader variant="public" /><main className="grid flex-1 place-items-center px-5 py-16"><section className="max-w-lg text-center"><FileWarning className="mx-auto text-primary" size={36} /><h1 className="mt-5 text-3xl font-extrabold">This CV is unavailable</h1><p className="mt-3 leading-7 text-muted-foreground">This link may be private, inactive, or reserved for a particular email address.</p><Button asChild className="mt-6"><Link to="/auth">Sign in with an invited email</Link></Button></section></main><Footer /></div>;
}