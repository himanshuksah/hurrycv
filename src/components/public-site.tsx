import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  CircleDollarSign,
  CircleHelp,
  Crown,
  Download,
  Eye,
  FilePlus2,
  FileCheck2,
  FilePenLine,
  FileSearch,
  FileText,
  Github,
  Globe,
  HeartHandshake,
  Info,
  Instagram,
  Layers3,
  LockKeyhole,
  Mail,
  MessageCircleMore,
  MessagesSquare,
  Plug,
  Puzzle,
  ShoppingCart,
  ShieldCheck,
  Scale,
  Sparkles,
  Upload,
  UsersRound,
  Wrench,
  Youtube,
} from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";

import { AppHeader, SiteBrand } from "@/components/app-header";
import { CurrencySwitcher, useCurrencyPreference } from "@/components/currency-switcher";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { currencyOptions, freePlanPrice, premiumLifetimePrice } from "@/lib/currency-data";
import { templates, type Template } from "@/lib/template-data";

export { templates, type Template } from "@/lib/template-data";

export function Footer() {
  const currentYear = new Date().getUTCFullYear();
  const copyrightYears = currentYear === 2026 ? "2026" : `2026 - ${currentYear}`;

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-2 lg:grid-cols-[1.25fr_0.85fr_0.9fr_1fr] lg:px-8">
        <div>
          <SiteBrand />
          <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">Technical Himanshu CV Builder is a professional CV builder that helps job seekers create clear, confident, ready-to-send applications—without starting from a blank page.</p>
          <a href="https://technicalhimanshu.in" target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-primary-hover"><HeartHandshake size={17} /> Technical Himanshu</a>
        </div>
        <FooterGroup title="Quick links" links={[{ to: "/templates", label: "Create a CV", icon: FilePlus2 }, { to: "/templates", label: "Browse templates", icon: BriefcaseBusiness }, { to: "/features", label: "CV features", icon: UsersRound }, { to: "/how-it-works", label: "How it works", icon: CircleHelp }]} />
        <FooterGroup title="Technical Himanshu CV Builder" links={[{ to: "/about", label: "About us", icon: Info }, { to: "/contact", label: "Contact us", icon: MessageCircleMore }, { to: "/privacy", label: "Privacy policy", icon: ShieldCheck }, { to: "/terms", label: "Terms & conditions", icon: Scale }, { to: "/refund-returns", label: "Refund & Return", icon: CircleDollarSign }, { to: "/faq", label: "Frequently asked questions", icon: CircleHelp }]} />
        <FooterExternalGroup title="From Technical Himanshu" links={[{ label: "Our Portfolio", href: "https://technicalhimanshu.in/", icon: BriefcaseBusiness }, { label: "BundleCraft Plugin", href: "https://bundlecraft.technicalhimanshu.in/", icon: Puzzle }, { label: "ChatConnect Plugin", href: "https://chatconnect.technicalhimanshu.in/", icon: MessagesSquare }, { label: "SastaGPL - Marketplace", href: "https://sastagpl.in/", icon: ShoppingCart }, { label: "Toolify - Tools Hub", href: "https://toolifypro.in/", icon: Wrench }, { label: "WordPress Plugins", href: "https://wordpress.org/plugins/search/technicalhimanshu", icon: Plug }, { label: "YouTube Tutorial", href: "https://www.youtube.com/@TechFixHUB", icon: Youtube }]} />
      </div>
      <div className="border-t border-border bg-secondary px-5 py-5 text-center text-sm text-muted-foreground"><Link to="/" className="font-semibold text-primary hover:underline">Technical Himanshu CV Builder</Link> Copyright © {copyrightYears} All Rights Reserved. Created with <span aria-label="love" role="img">❤️</span> By <a href="https://technicalhimanshu.in/" target="_blank" rel="noreferrer" className="font-semibold text-primary hover:underline">Technical Himanshu</a>.</div>
    </footer>
  );
}

function FooterGroup({ title, links }: { title: string; links: { to: "/templates" | "/features" | "/how-it-works" | "/about" | "/contact" | "/faq" | "/privacy" | "/terms" | "/refund-returns"; label: string; icon: typeof FileCheck2 }[] }) {
  return <div><h2 className="text-base font-extrabold text-foreground">{title}</h2><div className="mt-4 grid gap-3">{links.map((link) => { const Icon = link.icon; return <Link key={link.label} to={link.to} className="flex items-center gap-3 text-sm text-muted-foreground transition hover:text-primary"><Icon size={17} strokeWidth={1.9} />{link.label}</Link>; })}</div></div>;
}

function FooterExternalGroup({ title, links }: { title: string; links: { label: string; href: string; icon: typeof FileCheck2 }[] }) {
  return <div><h2 className="text-base font-extrabold text-foreground">{title}</h2><div className="mt-4 grid gap-3">{links.map((link) => { const Icon = link.icon; return <a key={link.label} href={link.href} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-sm text-muted-foreground transition hover:text-primary"><Icon size={17} strokeWidth={1.9} />{link.label}</a>; })}</div></div>;
}

export function PublicLayout({ children }: { children: ReactNode }) {
  return <div className="public-page min-h-screen bg-background text-foreground"><AppHeader variant="public" /><main>{children}</main><Footer /></div>;
}

export function SectionHeading({ eyebrow, title, copy, centered = false }: { eyebrow: string; title: string; copy?: string; centered?: boolean }) {
  return <div className={centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}><p className="text-sm font-bold text-primary">{eyebrow}</p><h1 className="mt-3 text-3xl font-extrabold tracking-normal text-foreground sm:text-5xl">{title}</h1>{copy ? <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg">{copy}</p> : null}</div>;
}

export function ResumePreview({ template, compact = false, complete = false }: { template: Template; compact?: boolean; complete?: boolean }) {
  const previewClassName = `template-sheet template-${template.accent} template-layout-${template.layout} ${compact ? "template-compact" : ""} ${complete ? "template-complete" : ""}`;

  if (template.layout === "profile") {
    return <div className={previewClassName}>
      <aside className="template-profile-sidebar">
        <div className="template-profile-photo" />
        <div className="template-name">Avery Morgan</div>
        <div className="template-role">Product Designer</div>
        <div className="template-contact">avery@email.com<br />Portland, OR<br />portfolio.example</div>
        <div className="template-profile-details"><div className="template-label">SKILLS</div><p className="template-copy">Research<br />Product strategy<br />Design systems</p></div>
      </aside>
      <div className="template-profile-main"><div className="template-topline" /><PreviewBody /></div>
    </div>;
  }

  if (template.layout === "executive") {
    return <div className={previewClassName}>
      <header className="template-executive-header"><div className="template-topline" /><div className="template-name">Avery Morgan</div><div className="template-role">Product Designer</div><div className="template-contact">avery@email.com · Portland, OR · portfolio.example</div></header>
      <div className="template-executive-body"><PreviewBody /></div>
    </div>;
  }

  return <div className={`template-sheet template-${template.accent} template-layout-${template.layout} ${compact ? "template-compact" : ""} ${complete ? "template-complete" : ""}`}>
    <div className="template-topline" />
    <div className="template-name">Avery Morgan</div>
    <div className="template-role">Product Designer</div>
    <div className="template-contact">avery@email.com · Portland, OR · portfolio.example</div>
    <PreviewBody />
  </div>;
}

export function TemplateAccessBadge({ access }: { access: Template["access"] }) {
  const premium = access === "premium";
  return <span className={`inline-flex items-center gap-1 border px-2 py-1 text-xs font-extrabold shadow-sm ${premium ? "border-primary bg-primary text-primary-foreground" : "border-primary/30 bg-card text-primary"}`}>{premium ? <Crown size={13} /> : <Check size={13} />}{premium ? "Premium" : "Free"}</span>;
}

function PreviewBody() {
  return <><div className="template-rule" /><div className="template-label">PROFILE</div><p className="template-copy">Designing thoughtful digital products with clarity, craft, and measurable impact.</p><div className="template-label">EXPERIENCE</div><div className="template-job"><strong>Northstar Studio</strong><span>2022 — Present</span></div><p className="template-copy">Led product direction across research, systems, and launch-ready interfaces.</p><div className="template-job"><strong>Common Ground</strong><span>2019 — 2022</span></div><div className="template-lines"><i /><i /><i /></div><div className="template-extra"><div className="template-extra-block"><div className="template-label">EDUCATION</div><div className="template-job"><strong>University of Washington</strong><span>2015 — 2019</span></div><p className="template-copy">B.A. Interaction Design · Seattle, WA</p></div><div className="template-extra-block"><div className="template-label">CORE SKILLS</div><div className="template-skills"><span>Product strategy</span><span>Research</span><span>Design systems</span><span>Figma</span></div></div><div className="template-extra-block"><div className="template-label">LANGUAGES</div><p className="template-copy">English · Native &nbsp; Spanish · Professional</p></div><div className="template-extra-block template-references"><div className="template-label">REFERENCES</div><div className="template-job"><strong>Jordan Lee · Director</strong><span>Available on request</span></div></div></div></>;
}

export function TemplateCard({ template }: { template: Template }) {
  return <Dialog><DialogTrigger asChild><Button type="button" variant="secondary" className="group h-auto w-full justify-start border-border bg-card p-3 text-left transition hover:-translate-y-1 hover:border-primary/40 hover:bg-card hover:shadow-card"><span className="relative block w-full"><span className="absolute right-2 top-2 z-10"><TemplateAccessBadge access={template.access} /></span><ResumePreview template={template} compact /><span className="flex items-start justify-between gap-3 px-1 pb-1 pt-4"><span><span className="block font-bold text-foreground">{template.name}</span><span className="mt-1 block text-sm font-normal text-muted-foreground">{template.category} template</span></span><ArrowRight className="mt-1 text-muted-foreground transition group-hover:text-primary" size={18} /></span></span></Button></DialogTrigger><DialogContent className="max-h-[calc(100vh-2rem)] max-w-2xl overflow-y-auto p-5 sm:p-6"><DialogHeader><p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">{template.access === "premium" ? "Premium" : "Free"} · {template.category} template</p><DialogTitle>{template.name}</DialogTitle><DialogDescription>{template.access === "premium" ? `${template.description} Free Forever users can build with this design before upgrading to download without a watermark.` : template.description}</DialogDescription></DialogHeader><ResumePreview template={template} /><DialogFooter><Button asChild variant="outline"><Link to="/templates/$slug" params={{ slug: template.slug }}>View template details <ArrowRight size={16} /></Link></Button><Button asChild><Link to="/auth" search={{ template: template.slug }}>Use this template <ArrowRight size={16} /></Link></Button></DialogFooter></DialogContent></Dialog>;
}

export function HomePage() {
  const featuredTemplate = templates.find((template) => template.slug === "atlas");
  if (!featuredTemplate) return null;
  return <PublicLayout>
    <section className="page-intro relative overflow-hidden border-b border-border">
      <div className="absolute inset-0 bg-cover bg-right bg-no-repeat opacity-25 sm:opacity-35" style={{ backgroundImage: "url('/images/cv-builder-hero.jpg')" }} />
      <div className="relative mx-auto grid min-h-[640px] max-w-7xl items-center px-5 py-20 lg:px-8">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card/90 px-3 py-1.5 text-sm font-semibold text-primary"><Sparkles size={16} /> Build with clarity. Apply with confidence.</div>
          <h1 className="mt-6 text-5xl font-extrabold leading-[1.04] tracking-normal text-foreground sm:text-6xl lg:text-7xl">Create Your CV.<br /><span className="text-primary">Get Hired Faster.</span></h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">Build a polished, professional CV from scratch—or bring in the one you already have and make every important detail stronger.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Button asChild size="large"><Link to="/templates">Start with a template <ArrowRight size={18} /></Link></Button><Button asChild size="large" variant="secondary"><Link to="/how-it-works">See how it works</Link></Button></div>
          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-muted-foreground"><span className="inline-flex items-center gap-2"><Check size={16} className="text-primary" />Import your current CV</span><span className="inline-flex items-center gap-2"><Check size={16} className="text-primary" />Free to build and edit</span><span className="inline-flex items-center gap-2"><Check size={16} className="text-primary" />Always editable</span></div>
        </div>
      </div>
    </section>
    <section className="border-b border-border bg-card"><div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 text-sm lg:grid-cols-3 lg:px-8"><div className="flex items-center gap-3 font-semibold text-foreground"><Check className="text-primary" size={20} />Professional layouts, ready to personalise</div><div className="flex items-center gap-3 font-semibold text-foreground"><Check className="text-primary" size={20} />Built for clear, scan-friendly applications</div><div className="flex items-center gap-3 font-semibold text-foreground"><Check className="text-primary" size={20} />Your content stays editable at every step</div></div></section>
    <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8"><div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><SectionHeading eyebrow="Original templates" title="A thoughtful format for every next step." copy="Choose a starting point that makes your experience feel immediately clear." /><Button asChild variant="secondary"><Link to="/templates">View all templates <ArrowRight size={16} /></Link></Button></div><div className="mt-10 grid gap-5 md:grid-cols-3">{templates.slice(0, 3).map((template) => <TemplateCard template={template} key={template.slug} />)}</div></section>
    <section className="border-y border-border bg-surface"><div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-[0.9fr_1.1fr] lg:px-8"><div><p className="text-sm font-bold text-primary">Already have a CV?</p><h2 className="mt-3 max-w-xl text-3xl font-extrabold tracking-normal text-foreground sm:text-4xl">Bring your experience into a better format.</h2><p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">Upload your existing PDF or DOCX. Technical Himanshu CV Builder reads your experience into editable sections so you can check the details, complete anything missing, and place it in a professional template.</p><div className="mt-8 grid gap-5"><ImportStep number="01" icon={<Upload size={18} />} title="Upload your current CV" copy="Your original file stays private while we prepare it for review." /><ImportStep number="02" icon={<FileText size={18} />} title="Review every detail" copy="Keep what is right, edit what needs attention, and add the details employers need." /><ImportStep number="03" icon={<Layers3 size={18} />} title="Choose your finished design" copy="Apply one of the professional templates without re-entering your information." /></div><Button asChild className="mt-8" size="large"><Link to="/auth" search={{ import: true }}>Import and rebuild my CV <ArrowRight size={18} /></Link></Button></div><div className="content-panel self-center p-5"><ResumePreview template={featuredTemplate} /><div className="mt-5 flex items-start gap-3 border-t border-border pt-5"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent text-primary"><Check size={18} /></span><p className="text-sm leading-6 text-muted-foreground">Your imported details become an editable foundation—not a final answer—so your finished CV stays accurate and truly yours.</p></div></div></div></section>
    <section className="border-y border-border bg-secondary"><div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-[0.85fr_1.15fr] lg:px-8"><SectionHeading eyebrow="Built for momentum" title="Your experience, made easy to shape." copy="Technical Himanshu CV Builder guides the important details into a clean, professional structure—without boxing you into a one-size-fits-all story." /><div className="grid gap-x-8 gap-y-9 sm:grid-cols-2"><FeatureBlock icon={<FileText />} title="Focused writing" copy="Keep every achievement clear and easy to scan." /><FeatureBlock icon={<Layers3 />} title="Flexible layouts" copy="Pick the structure that feels like your next role." /><FeatureBlock icon={<ShieldCheck />} title="Your story stays yours" copy="Built with care for your personal career information." /><FeatureBlock icon={<Sparkles />} title="Ready to refine" copy="A calm workspace for the details that matter." /></div></div></section>
    <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8"><div className="grid gap-12 lg:grid-cols-2 lg:items-center"><div className="rounded-md border border-border bg-card p-5 shadow-card"><ResumePreview template={featuredTemplate} /></div><div><SectionHeading eyebrow="Simple by design" title="From blank page to polished CV." copy="A better starting point means more time for the work that tells your story." /><ol className="mt-8 grid gap-5">{["Choose a template that fits your direction.", "Add the experience only you can share.", "Refine your CV when every detail feels right."].map((item, index) => <li className="flex gap-4" key={item}><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{index + 1}</span><p className="pt-1 text-base font-semibold text-foreground">{item}</p></li>)}</ol></div></div></section>
    <LandingPricing />
    <section className="bg-primary px-5 py-18 text-primary-foreground"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-center"><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary-foreground/75">Ready when you are</p><h2 className="mt-2 text-3xl font-extrabold tracking-normal sm:text-4xl">Make your next application count.</h2></div><Button asChild size="large" variant="secondary"><Link to="/templates">Explore templates <ArrowRight size={18} /></Link></Button></div></section>
  </PublicLayout>;
}

function LandingPricing() {
  const { currency, chooseCurrency } = useCurrencyPreference();
  const price = premiumLifetimePrice(currency);
  const freePrice = freePlanPrice(currency);
  const option = currencyOptions[currency];
  return <section className="border-t border-border bg-secondary"><div className="mx-auto max-w-7xl px-5 py-20 lg:px-8"><div className="flex flex-col gap-6 border-b border-border pb-8 md:flex-row md:items-end md:justify-between"><SectionHeading eyebrow="Pricing plans" title="Build for free. Upgrade once, keep it for life." copy="Start with every essential CV-building tool. Choose Premium whenever you want every template in the collection." /><div className="shrink-0"><p className="mb-3 text-sm font-bold text-muted-foreground">Show prices in</p><CurrencySwitcher currency={currency} onCurrencyChange={chooseCurrency} /></div></div><div className="mx-auto mt-10 grid max-w-5xl gap-5 md:grid-cols-2 md:items-stretch"><article className="flex flex-col border border-border bg-card p-7"><span className="grid h-11 w-11 place-items-center rounded-md bg-accent text-primary"><Check size={20} /></span><p className="mt-6 text-sm font-bold uppercase tracking-[0.14em] text-primary">Your starting plan</p><h2 className="mt-2 text-3xl font-extrabold">Free Forever</h2><p className="mt-5 inline-flex items-center gap-2 text-4xl font-extrabold"><span aria-hidden="true" className="text-2xl">{option.flag}</span>{freePrice}</p><p className="mt-2 text-sm font-semibold text-muted-foreground">No payment details required</p><div className="my-6 border-t border-border" /><ul className="grid gap-3 text-sm font-medium"><li className="flex items-center gap-3"><span className="grid h-5 w-5 place-items-center rounded-full bg-accent text-primary"><Check size={13} /></span>Create one CV with three Free templates</li><li className="flex items-center gap-3"><span className="grid h-5 w-5 place-items-center rounded-full bg-accent text-primary"><Check size={13} /></span>Import your current CV</li><li className="flex items-center gap-3"><span className="grid h-5 w-5 place-items-center rounded-full bg-accent text-primary"><Check size={13} /></span>PDF download with a Free template</li></ul><div className="mt-auto pt-8"><Button asChild className="w-full" variant="outline"><Link to="/auth">Create a free account <ArrowRight size={16} /></Link></Button></div></article><article className="relative flex flex-col border border-primary bg-card p-7 pt-14 shadow-card md:-my-3 md:p-8 md:pt-16"><div className="absolute inset-x-0 top-0 flex h-9 items-center justify-center bg-primary text-xs font-extrabold uppercase tracking-[0.12em] text-primary-foreground">Recommended · best value</div><span className="grid h-11 w-11 place-items-center rounded-md bg-accent text-primary"><Crown size={20} /></span><p className="mt-6 text-sm font-bold uppercase tracking-[0.14em] text-primary">Everything unlocked</p><h2 className="mt-2 text-3xl font-extrabold">Premium</h2><p className="mt-5 inline-flex items-center gap-2 text-4xl font-extrabold"><span aria-hidden="true" className="text-2xl">{option.flag}</span>{price}</p><p className="mt-2 text-sm font-semibold text-muted-foreground">One-time payment · yours for life</p><div className="my-6 border-t border-border" /><ul className="grid gap-3 text-sm font-medium"><li className="flex items-center gap-3"><span className="grid h-5 w-5 place-items-center rounded-full bg-accent text-primary"><Check size={13} /></span>Unlimited CVs and every template</li><li className="flex items-center gap-3"><span className="grid h-5 w-5 place-items-center rounded-full bg-accent text-primary"><Check size={13} /></span>One payment, no monthly fees</li><li className="flex items-center gap-3"><span className="grid h-5 w-5 place-items-center rounded-full bg-accent text-primary"><Check size={13} /></span>Lifetime access to new designs</li></ul><div className="mt-auto pt-8"><Button asChild className="w-full"><Link to="/plan">Get Premium for {price} <ArrowRight size={16} /></Link></Button><Button asChild className="mt-3 w-full" variant="text"><Link to="/pricing">See full plan comparison</Link></Button></div></article></div></div></section>;
}

function FeatureBlock({ icon, title, copy }: { icon: ReactNode; title: string; copy: string }) { return <div className="border-l-2 border-primary/30 pl-5"><div className="text-primary">{icon}</div><h3 className="mt-4 font-bold text-foreground">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{copy}</p></div>; }

function ImportStep({ number, icon, title, copy }: { number: string; icon: ReactNode; title: string; copy: string }) { return <div className="grid grid-cols-[2rem_1fr] gap-4"><span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-xs font-extrabold text-primary-foreground">{number}</span><div><div className="flex items-center gap-2 text-primary">{icon}<h3 className="font-bold text-foreground">{title}</h3></div><p className="mt-2 text-sm leading-6 text-muted-foreground">{copy}</p></div></div>; }

export function TemplatesPage() { return <PublicLayout><section className="mx-auto max-w-7xl px-5 py-16 lg:px-8"><SectionHeading eyebrow="Template gallery" title="Find a layout that feels like you." copy="Free Forever includes three download-ready templates. Premium opens every design and unlimited CVs for life." centered /><div className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-x-6 gap-y-3 text-sm font-semibold text-muted-foreground"><TemplateFact icon={<Eye size={17} />} text="Open every design in full" /><TemplateFact icon={<FilePenLine size={17} />} text="Build with every template" /><TemplateFact icon={<Crown size={17} />} text="Premium downloads without a watermark" /></div><TemplateGallery /></section><CtaBand eyebrow="Ready to begin?" title="Choose the layout for your next opportunity." action="Start with a template" /></PublicLayout>; }

function TemplateGallery() {
  const [access, setAccess] = useState<"all" | "free" | "premium">("all");
  const [activeCategory, setActiveCategory] = useState("All");
  const categories = ["All", ...Array.from(new Set(templates.map((template) => template.category)))];
  const visibleTemplates = templates.filter((template) => (access === "all" || template.access === access) && (activeCategory === "All" || template.category === activeCategory));
  return <><div className="mt-10 flex flex-wrap justify-center gap-2"><Button type="button" size="sm" variant={access === "all" ? "primary" : "outline"} aria-pressed={access === "all"} onClick={() => setAccess("all")}>All templates</Button><Button type="button" size="sm" variant={access === "free" ? "primary" : "outline"} aria-pressed={access === "free"} onClick={() => setAccess("free")}>Free templates</Button><Button type="button" size="sm" variant={access === "premium" ? "primary" : "outline"} aria-pressed={access === "premium"} onClick={() => setAccess("premium")}><Crown size={15} />Premium templates</Button></div><div className="mt-3 flex flex-wrap justify-center gap-2">{categories.map((category) => <Button key={category} type="button" size="sm" variant={category === activeCategory ? "secondary" : "text"} aria-pressed={category === activeCategory} onClick={() => setActiveCategory(category)}>{category}</Button>)}</div><p className="mt-6 text-center text-sm text-muted-foreground">{visibleTemplates.length} {access === "all" ? "layouts" : `${access} layouts`} available</p><div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visibleTemplates.map((template) => <TemplateCard template={template} key={template.slug} />)}</div></>;
}

function TemplateFact({ icon, text }: { icon: ReactNode; text: string }) { return <span className="inline-flex items-center gap-2"><span className="text-primary">{icon}</span>{text}</span>; }

export function TemplateDetailPage({ template }: { template: Template }) { return <PublicLayout><section className="mx-auto grid max-w-6xl gap-12 px-5 py-14 lg:grid-cols-[1fr_0.8fr] lg:items-center lg:px-8"><div className="relative rounded-md border border-border bg-secondary p-5 shadow-card"><span className="absolute right-7 top-7 z-10"><TemplateAccessBadge access={template.access} /></span><ResumePreview template={template} /></div><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">{template.category} template</p><h1 className="mt-3 text-4xl font-extrabold tracking-normal sm:text-5xl">{template.name}</h1><p className="mt-5 text-lg leading-8 text-muted-foreground">{template.description}</p><ul className="mt-7 grid gap-3 text-sm text-muted-foreground">{["Clear information hierarchy", "Original visual structure", "Made for a polished first impression"].map((point) => <li key={point} className="flex items-center gap-3"><Check className="text-primary" size={17} />{point}</li>)}</ul><div className="mt-8 flex flex-wrap gap-3"><Button asChild size="large"><Link to="/auth" search={{ template: template.slug }}>Use this template <ArrowRight size={18} /></Link></Button><Button asChild size="large" variant="secondary"><Link to="/templates">Compare templates</Link></Button></div></div></section></PublicLayout>; }

export function InformationPage({ eyebrow, title, copy, children }: { eyebrow: string; title: string; copy: string; children: ReactNode }) { return <PublicLayout><section className="border-b border-border bg-secondary"><div className="mx-auto max-w-7xl px-5 py-16 lg:px-8"><SectionHeading eyebrow={eyebrow} title={title} copy={copy} /></div></section><section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">{children}</section></PublicLayout>; }

function FeaturePanel({ icon, number, title, copy }: { icon: ReactNode; number: string; title: string; copy: string }) { return <article className="border border-border bg-card p-6 transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-card"><div className="flex items-center justify-between"><span className="grid h-10 w-10 place-items-center rounded-full bg-accent text-primary">{icon}</span><span className="text-sm font-extrabold text-primary">{number}</span></div><h2 className="mt-6 text-xl font-extrabold text-foreground">{title}</h2><p className="mt-3 leading-7 text-muted-foreground">{copy}</p></article>; }

function CtaBand({ eyebrow, title, action = "Explore templates" }: { eyebrow: string; title: string; action?: string }) { return <section className="bg-primary px-5 py-16 text-primary-foreground"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 lg:flex-row lg:items-center lg:px-8"><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary-foreground/75">{eyebrow}</p><h2 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-normal sm:text-4xl">{title}</h2></div><Button asChild size="large" variant="secondary"><Link to="/templates">{action} <ArrowRight size={18} /></Link></Button></div></section>; }

export function FeaturePage() {
  const features = [
    { icon: <Layers3 size={20} />, number: "01", title: "Original professional templates", copy: "Choose from distinct Technical Himanshu CV Builder layouts built to keep your experience clear, readable, and well organised." },
    { icon: <Upload size={20} />, number: "02", title: "Import your existing CV", copy: "Upload the CV you already have, review the extracted information, and use it as an editable starting point." },
    { icon: <FilePenLine size={20} />, number: "03", title: "Editable CV sections", copy: "Update your personal details, summary, experience, education, skills, languages, and other relevant information whenever you need." },
    { icon: <Eye size={20} />, number: "04", title: "Live document preview", copy: "See your CV layout while you write and switch templates without re-entering your important details." },
    { icon: <Download size={20} />, number: "05", title: "PDF when you are ready", copy: "Download a print-ready PDF with a Free template, or upgrade to Premium for watermark-free downloads from every design." },
    { icon: <LockKeyhole size={20} />, number: "06", title: "Private by default", copy: "Your CV content remains private under your account unless you choose to share a CV through the available controls." },
  ];

  return <PublicLayout>
    <section className="border-b border-border bg-secondary"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[1fr_0.75fr] lg:items-end lg:px-8"><SectionHeading eyebrow="Technical Himanshu CV Builder features" title="Practical tools for a professional CV." copy="Start with a design, add your real experience, and keep control of every section until your CV is ready to send." /><div className="border-l-2 border-primary pl-5 text-sm leading-7 text-muted-foreground"><strong className="block text-foreground">Free Forever starts every account.</strong> Create one CV with three Free templates and download it as a PDF. Premium is a one-time lifetime upgrade for unlimited CVs and every template.</div></div></section>
    <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8"><div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{features.map((feature) => <FeaturePanel key={feature.number} {...feature} />)}</div></section>
    <section className="border-y border-border bg-secondary"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-8"><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Built around your information</p><h2 className="mt-3 text-3xl font-extrabold tracking-normal sm:text-4xl">Your CV content is reusable, not locked into one layout.</h2></div><div className="grid gap-4 sm:grid-cols-3">{[["Import", "Bring your current CV into editable sections."], ["Refine", "Review and strengthen the information that represents you."], ["Choose", "Apply the template that best suits your next opportunity."]].map(([title, copy]) => <div className="border-t-2 border-primary pt-4" key={title}><h3 className="font-bold text-foreground">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{copy}</p></div>)}</div></div></section>
    <CtaBand eyebrow="Your next step" title="Choose a professional template and make it your own." action="Browse templates" />
  </PublicLayout>;
}

export function HowItWorksPage() {
  const steps = [
    { number: "01", icon: <Layers3 size={21} />, title: "Choose a template", copy: "Browse original Technical Himanshu CV Builder designs, open a full preview, and select the layout that fits your experience.", action: "Browse templates", to: "/templates" as const },
    { number: "02", icon: <Upload size={21} />, title: "Start fresh or import", copy: "Create a free account, begin with a blank CV, or upload your current PDF or DOCX to review its details in editable sections.", action: "Create your CV", to: "/cvs/new" as const },
    { number: "03", icon: <FileSearch size={21} />, title: "Make it accurate", copy: "Add and refine the experience, education, skills, and contact details that should appear in your application.", action: "Explore features", to: "/features" as const },
    { number: "04", icon: <Download size={21} />, title: "Mark Live or download", copy: "When the CV represents you well, mark it Live if you want to share it or download the print-ready PDF whenever you need it.", action: "Find your design", to: "/templates" as const },
  ];

  return <PublicLayout>
    <section className="border-b border-border bg-secondary"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[1fr_0.75fr] lg:items-end lg:px-8"><SectionHeading eyebrow="How Technical Himanshu CV Builder works" title="A straightforward way to turn experience into a CV." copy="Choose a template, build from your real information, and keep editing until the document feels right for your next application." /><p className="border-l-2 border-primary pl-5 text-sm leading-7 text-muted-foreground">There are no mandatory sections or completion gates. You decide when to mark a CV Live and when to download it.</p></div></section>
    <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8"><div className="grid gap-px overflow-hidden border border-border bg-border md:grid-cols-2">{steps.map((step) => <article key={step.number} className="flex min-w-0 flex-col bg-background p-7"><div className="flex items-center justify-between gap-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-primary">{step.icon}</span><span className="text-sm font-extrabold text-primary">{step.number}</span></div><h2 className="mt-6 text-2xl font-extrabold text-foreground">{step.title}</h2><p className="mt-3 max-w-md leading-7 text-muted-foreground">{step.copy}</p><Button asChild className="mt-auto pt-6" size="sm" variant="text"><Link to={step.to}>{step.action} <ArrowRight size={16} /></Link></Button></article>)}</div></section>
    <section className="border-y border-border bg-card"><div className="mx-auto grid max-w-7xl gap-8 px-5 py-16 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:px-8"><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Your information first</p><h2 className="mt-3 text-3xl font-extrabold tracking-normal sm:text-4xl">Change the design without starting your CV over.</h2></div><p className="text-lg leading-8 text-muted-foreground">Technical Himanshu CV Builder keeps your work history, education, skills, and contact details in editable sections. You can select a different template as your story develops, so the important information stays with you.</p></div></section>
    <CtaBand eyebrow="Ready when you are" title="Start with the design that makes your experience clear." action="Choose a template" />
  </PublicLayout>;
}

export function AboutPage() {
  return <PublicLayout>
    <section className="border-b border-border bg-secondary"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[1fr_0.75fr] lg:items-end lg:px-8"><SectionHeading eyebrow="About Technical Himanshu CV Builder" title="A clearer, more confident way to create your CV." copy="Technical Himanshu CV Builder is built for people who want their experience to look professional, stay accurate, and be ready for the next opportunity—without starting from a blank page." /><div className="border-l-2 border-primary pl-5"><p className="text-sm font-bold text-foreground">Create Your CV. Get Hired Faster.</p><p className="mt-2 text-sm leading-7 text-muted-foreground">Choose a design, make every detail your own, and download a CV that is ready to send.</p></div></div></section>
    <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8"><div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]"><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Why Technical Himanshu CV Builder exists</p><h2 className="mt-3 text-3xl font-extrabold tracking-normal sm:text-4xl">Your experience deserves more than a generic document.</h2></div><div className="space-y-5 text-lg leading-8 text-muted-foreground"><p>A CV is often the first introduction to a potential employer. Technical Himanshu CV Builder makes it simpler to organise your real experience into a clear, professional document that is easy to review, update, and adapt.</p><p>Start with an original Technical Himanshu CV Builder template or import an existing PDF or DOCX. Your information becomes editable sections, so you can fill in missing details, improve what matters, and choose the layout that fits your direction.</p><p>There are no mandatory completion gates. You stay in control of when your CV is ready to download, mark Live, or share through the controls available in your account.</p></div></div><div className="mt-16 grid gap-px overflow-hidden border border-border bg-border md:grid-cols-3"><AboutPrinciple number="01" title="Your information leads" copy="Your experience, skills, education, and goals shape the document—not filler copy or a one-size-fits-all profile." /><AboutPrinciple number="02" title="Build with flexibility" copy="Switch templates, edit sections, import an existing CV, and keep refining as your career grows." /><AboutPrinciple number="03" title="Stay in control" copy="Your CV is private by default. You decide when to download, mark it Live, or share it." /></div></section>
    <section className="border-y border-border bg-card"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:px-8"><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">What you can do</p><h2 className="mt-3 text-3xl font-extrabold tracking-normal sm:text-4xl">One place for the important parts of your job search.</h2><p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">Technical Himanshu CV Builder keeps the CV process focused: pick a design, work through your information, then use your finished document wherever your next application takes you.</p></div><div className="grid gap-4 sm:grid-cols-2"><AboutCapability icon={<Layers3 size={20} />} title="Choose an original template" copy="Find a layout that makes your career story easy to scan." /><AboutCapability icon={<Upload size={20} />} title="Import a current CV" copy="Bring in your existing PDF or DOCX and review the extracted details." /><AboutCapability icon={<FilePenLine size={20} />} title="Keep every section editable" copy="Update your contact details, experience, education, skills, and more." /><AboutCapability icon={<Download size={20} />} title="Download when ready" copy="Create a print-ready PDF whenever you need a fresh version." /></div></div></section>
    <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8"><div className="grid gap-10 border border-border bg-secondary p-7 sm:p-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center"><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Created by Technical Himanshu</p><h2 className="mt-3 text-3xl font-extrabold tracking-normal sm:text-4xl">A practical product for people preparing their next move.</h2></div><div><p className="text-lg leading-8 text-muted-foreground">Technical Himanshu CV Builder is created by Technical Himanshu, with a focus on useful digital products that make everyday work clearer and easier. The goal is straightforward: give every job seeker a dependable place to build, improve, and present their CV with confidence.</p><Button asChild className="mt-6" variant="outline"><a href="https://technicalhimanshu.in" target="_blank" rel="noreferrer">Visit Technical Himanshu <ArrowRight size={16} /></a></Button></div></div></section>
    <CtaBand eyebrow="Start with your experience" title="Find the professional template that fits your direction." action="Explore templates" />
  </PublicLayout>;
}

function AboutPrinciple({ number, title, copy }: { number: string; title: string; copy: string }) { return <article className="bg-background p-7"><p className="text-sm font-extrabold text-primary">{number}</p><h2 className="mt-5 text-xl font-extrabold text-foreground">{title}</h2><p className="mt-3 leading-7 text-muted-foreground">{copy}</p></article>; }

function AboutCapability({ icon, title, copy }: { icon: ReactNode; title: string; copy: string }) { return <article className="border-l-2 border-primary bg-background p-5"><span className="text-primary">{icon}</span><h3 className="mt-4 font-extrabold text-foreground">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{copy}</p></article>; }

export function ContactPage() {
  const [formStatus, setFormStatus] = useState("");

  function openSupportEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const subject = String(form.get("subject") ?? "General question").trim();
    const message = String(form.get("message") ?? "").trim();
    const emailSubject = `Technical Himanshu CV Builder support: ${subject}`;
    const emailBody = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;
    window.location.href = `mailto:support@technicalhimanshu.in?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
    setFormStatus("Your email app is opening with your message ready to send.");
  }

  return <PublicLayout>
    <section className="border-b border-border bg-secondary"><div className="mx-auto grid max-w-7xl gap-8 px-5 py-16 lg:grid-cols-[1fr_0.7fr] lg:items-end lg:px-8"><SectionHeading eyebrow="Contact Technical Himanshu CV Builder" title="Helpful support for every step of your CV journey." copy="Use the contact form for account help, CV questions, template feedback, plan support, or anything that makes building your CV harder than it should be." /><p className="border-l-2 border-primary pl-5 text-sm leading-7 text-muted-foreground">For your security, never include passwords, payment details, or full sensitive documents in an email.</p></div></section>
    <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[0.82fr_1.18fr] lg:px-8"><aside className="space-y-8"><div className="border-l-2 border-primary pl-5"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Before you write</p><h2 className="mt-3 text-2xl font-extrabold">The FAQ may already have the answer.</h2><p className="mt-3 leading-7 text-muted-foreground">Find guidance on templates, importing a CV, editing sections, marking a CV Live, sharing, downloading, and account plans.</p><Button asChild className="mt-6" variant="outline"><Link to="/faq">Read the FAQ <ArrowRight size={16} /></Link></Button></div><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Contact details</p><div className="mt-4 grid gap-3"><ContactLink icon={<Mail size={18} />} label="Email support" value="support@technicalhimanshu.in" href="mailto:support@technicalhimanshu.in" /><ContactLink icon={<Globe size={18} />} label="Website" value="technicalhimanshu.in" href="https://technicalhimanshu.in" /></div></div><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Follow Technical Himanshu</p><div className="mt-4 flex flex-wrap gap-2"><SocialLink icon={<Instagram size={18} />} label="Instagram" href="https://www.instagram.com/technicalhimanshu" /><SocialLink icon={<Github size={18} />} label="GitHub" href="https://github.com/himanshuksah" /></div></div></aside><div className="border border-border bg-card p-6 shadow-card sm:p-8"><MessageCircleMore className="text-primary" size={27} /><h2 className="mt-5 text-2xl font-extrabold">Send a message</h2><p className="mt-3 max-w-xl leading-7 text-muted-foreground">Complete this form and your email app will open with the message addressed to Technical Himanshu CV Builder support.</p><form className="mt-7 grid gap-5" onSubmit={openSupportEmail}><div className="grid gap-5 sm:grid-cols-2"><div className="grid gap-2"><Label htmlFor="contact-name">Your name</Label><Input id="contact-name" name="name" autoComplete="name" required placeholder="Your name" /></div><div className="grid gap-2"><Label htmlFor="contact-email">Email address</Label><Input id="contact-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></div></div><div className="grid gap-2"><Label htmlFor="contact-subject">What can we help with?</Label><Input id="contact-subject" name="subject" required placeholder="For example: I need help importing my CV" /></div><div className="grid gap-2"><Label htmlFor="contact-message">Your message</Label><Textarea id="contact-message" name="message" required className="min-h-36 resize-y" placeholder="Tell us what happened and which page you were using." /></div><div className="flex flex-wrap items-center gap-4"><Button type="submit" size="large">Email Technical Himanshu CV Builder support <ArrowRight size={18} /></Button>{formStatus ? <p className="text-sm font-medium text-primary" role="status">{formStatus}</p> : null}</div></form></div></section>
    <section className="border-y border-border bg-secondary"><div className="mx-auto grid max-w-7xl gap-5 px-5 py-10 text-sm sm:grid-cols-3 lg:px-8"><ContactReason title="Using Technical Himanshu CV Builder" copy="Ask for help with creating, editing, downloading, or sharing your CV." /><ContactReason title="Templates and plans" copy="Send feedback about templates or ask about Free Forever and Premium access." /><ContactReason title="Account questions" copy="Tell us about sign-in, profile, privacy, or account-access issues." /></div></section>
  </PublicLayout>;
}

function ContactReason({ title, copy }: { title: string; copy: string }) { return <div><h2 className="font-extrabold text-foreground">{title}</h2><p className="mt-2 leading-6 text-muted-foreground">{copy}</p></div>; }

function ContactLink({ icon, label, value, href }: { icon: ReactNode; label: string; value: string; href: string }) { return <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noreferrer" : undefined} className="flex items-center gap-3 border border-border bg-card p-4 text-sm transition hover:border-primary/40 hover:text-primary"><span className="text-primary">{icon}</span><span><span className="block font-bold text-foreground">{label}</span><span className="mt-1 block text-muted-foreground">{value}</span></span></a>; }

function SocialLink({ icon, label, href }: { icon: ReactNode; label: string; href: string }) { return <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border border-border bg-card px-4 py-3 text-sm font-bold text-foreground transition hover:border-primary/40 hover:text-primary"><span className="text-primary">{icon}</span>{label}</a>; }

export function FaqPage() {
  const faqs = [
    ["Is Technical Himanshu CV Builder free to use?", "Yes. Every account starts on Free Forever. You can create, import, edit, mark Live, and download CVs without a subscription."],
    ["What is included with Premium?", "Premium is an optional one-time lifetime upgrade that unlocks every free and Premium template. It is shown as ₹99 in INR or $5 in USD."],
    ["Can I import my current CV?", "Yes. Upload your current PDF or DOCX, review the extracted information, and use it as an editable starting point for a new CV."],
    ["Can I change my template later?", "Yes. Your information stays in editable CV sections, so you can select another template without re-entering the important details."],
    ["Do I need to complete every section?", "No. There are no mandatory fields or completion gates. Add the sections that are relevant to your application and refine them whenever you wish."],
    ["How do I mark a CV Live?", "Open the CV editor and use the Mark Live control. A Live CV remains editable; you can switch it back to Draft whenever you need."],
    ["How do I download my CV?", "Open the CV editor, use the PDF preview or Download PDF action, and save the print-ready version from the print window."],
    ["Is my CV private?", "Yes. CVs are private by default. You control if and when you share a CV using the sharing options in your CV library."],
    ["Can I use Technical Himanshu CV Builder for international applications?", "Yes. You can select A4 or US Letter paper and choose a target country as a starting point for your CV."],
  ];

  return <PublicLayout>
    <section className="border-b border-border bg-secondary"><div className="mx-auto max-w-7xl px-5 py-16 lg:px-8"><SectionHeading eyebrow="Frequently asked questions" title="Clear answers before you build your CV." copy="Find practical information about templates, importing, editing, plans, privacy, sharing, and PDF downloads." /></div></section>
    <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[0.72fr_1.28fr] lg:px-8"><aside className="border-l-2 border-primary pl-5"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Free CV building</p><h2 className="mt-3 text-2xl font-extrabold">Start from your real experience.</h2><p className="mt-3 leading-7 text-muted-foreground">Bring your existing CV or start fresh. Technical Himanshu CV Builder gives your information a structured, professional format.</p><Button asChild className="mt-6" variant="outline"><Link to="/templates">Browse templates <ArrowRight size={16} /></Link></Button></aside><div className="divide-y divide-border border-y border-border">{faqs.map(([question, answer]) => <details className="group py-5" key={question}><summary className="grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-4 font-bold text-foreground"><span className="min-w-0">{question}</span><ChevronDown className="shrink-0 text-primary transition group-open:rotate-180" size={20} /></summary><p className="max-w-2xl pt-3 leading-7 text-muted-foreground">{answer}</p></details>)}</div></section>
    <CtaBand eyebrow="Ready to begin?" title="Explore the templates and choose a professional starting point." action="View all templates" />
  </PublicLayout>;
}

export function LegalPage({ title, updated, sections }: { title: string; updated: string; sections: { heading: string; content: ReactNode }[] }) { return <PublicLayout><section className="border-b border-border bg-secondary"><div className="mx-auto max-w-7xl px-5 py-16 lg:px-8"><SectionHeading eyebrow="Technical Himanshu CV Builder legal" title={title} copy={`Last updated: ${updated}`} /></div></section><article className="mx-auto max-w-4xl px-5 py-16 lg:px-8"><div className="border-l-2 border-primary pl-5 text-sm leading-7 text-muted-foreground">We use clear language to explain how Technical Himanshu CV Builder works and what you can expect when you use it.</div><div className="mt-12 grid gap-10">{sections.map((section, index) => <section key={section.heading} className="border-b border-border pb-10 last:border-0"><p className="text-sm font-extrabold text-primary">{String(index + 1).padStart(2, "0")}</p><h2 className="mt-3 text-2xl font-extrabold text-foreground">{section.heading}</h2><div className="mt-4 max-w-3xl leading-7 text-muted-foreground">{section.content}</div></section>)}</div><div className="mt-10 border-t border-border pt-8"><p className="text-sm leading-7 text-muted-foreground">Need help understanding this page? Visit our contact page and we will point you in the right direction.</p><Button asChild className="mt-4" variant="outline"><Link to="/contact">Contact us <ArrowRight size={16} /></Link></Button></div></article></PublicLayout>; }