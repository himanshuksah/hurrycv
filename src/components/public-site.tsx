import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  CircleDollarSign,
  CircleHelp,
  FilePlus2,
  FileCheck2,
  FileText,
  HeartHandshake,
  Info,
  Layers3,
  Menu,
  MessageCircleMore,
  MessagesSquare,
  Plug,
  Puzzle,
  ShoppingCart,
  ShieldCheck,
  Scale,
  Sparkles,
  UsersRound,
  Wrench,
  X,
  Youtube,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { templates, type Template } from "@/lib/template-data";

export { templates, type Template } from "@/lib/template-data";

const navItems = [
  { to: "/templates" as const, label: "Templates" },
  { to: "/features" as const, label: "Features" },
  { to: "/how-it-works" as const, label: "How it works" },
  { to: "/faq" as const, label: "FAQ" },
];

function Logo() {
  return (
    <div className="inline-flex items-center gap-3">
      <span className="grid h-9 w-9 place-items-center rounded-md bg-primary text-primary-foreground shadow-brand">
        <FileCheck2 size={19} strokeWidth={2.5} />
      </span>
      <span className="grid leading-none">
        <Link to="/" className="text-lg font-extrabold tracking-normal text-foreground" aria-label="HurryCV home">HurryCV</Link>
        <a href="https://technicalhimanshu.in" target="_blank" rel="noreferrer" className="mt-1 text-[0.7rem] font-semibold text-muted-foreground hover:text-primary">by Technical Himanshu</a>
      </span>
    </div>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          {navItems.map((item) => (
            <Link key={item.to} to={item.to} className="text-sm font-medium text-muted-foreground transition hover:text-foreground">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <Button asChild variant="text"><Link to="/auth">Sign in</Link></Button>
          <Button asChild><Link to="/templates">Create my CV <ArrowRight size={16} /></Link></Button>
        </div>
        <Button variant="secondary" size="icon" className="md:hidden" aria-label="Toggle navigation" onClick={() => setOpen((value) => !value)}>
          {open ? <X size={19} /> : <Menu size={19} />}
        </Button>
      </div>
      {open ? (
        <nav className="border-t border-border bg-background px-5 py-4 md:hidden" aria-label="Mobile navigation">
          <div className="mx-auto grid max-w-7xl gap-1">
            {navItems.map((item) => (
              <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className="rounded-md px-3 py-3 text-sm font-medium hover:bg-accent">
                {item.label}
              </Link>
            ))}
            <Link to="/auth" onClick={() => setOpen(false)} className="rounded-md px-3 py-3 text-sm font-medium hover:bg-accent">Sign in</Link>
            <Button asChild className="mt-2"><Link to="/templates" onClick={() => setOpen(false)}>Create my CV <ArrowRight size={16} /></Link></Button>
          </div>
        </nav>
      ) : null}
    </header>
  );
}

function Footer() {
  const currentYear = new Date().getUTCFullYear();
  const copyrightYears = currentYear === 2026 ? "2026" : `2026 - ${currentYear}`;

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-2 lg:grid-cols-[1.25fr_0.85fr_0.9fr_1fr] lg:px-8">
        <div>
          <Logo />
          <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">HurryCV is a professional CV builder that helps job seekers create clear, confident, ready-to-send applications—without starting from a blank page.</p>
          <a href="https://technicalhimanshu.in" target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-primary-hover"><HeartHandshake size={17} /> Technical Himanshu</a>
        </div>
        <FooterGroup title="Quick links" links={[{ to: "/templates", label: "Create a CV", icon: FilePlus2 }, { to: "/templates", label: "Browse templates", icon: BriefcaseBusiness }, { to: "/features", label: "CV features", icon: UsersRound }, { to: "/how-it-works", label: "How it works", icon: CircleHelp }]} />
        <FooterGroup title="HurryCV" links={[{ to: "/about", label: "About us", icon: Info }, { to: "/contact", label: "Contact us", icon: MessageCircleMore }, { to: "/privacy", label: "Privacy policy", icon: ShieldCheck }, { to: "/terms", label: "Terms & conditions", icon: Scale }, { to: "/refund-returns", label: "Refund & Return", icon: CircleDollarSign }, { to: "/faq", label: "Frequently asked questions", icon: CircleHelp }]} />
        <FooterExternalGroup title="From Technical Himanshu" links={[{ label: "Our Portfolio", href: "https://technicalhimanshu.in/", icon: BriefcaseBusiness }, { label: "BundleCraft Plugin", href: "https://bundlecraft.technicalhimanshu.in/", icon: Puzzle }, { label: "ChatConnect Plugin", href: "https://chatconnect.technicalhimanshu.in/", icon: MessagesSquare }, { label: "SastaGPL - Marketplace", href: "https://sastagpl.in/", icon: ShoppingCart }, { label: "Toolify - Tools Hub", href: "https://toolifypro.in/", icon: Wrench }, { label: "WordPress Plugins", href: "https://wordpress.org/plugins/search/technicalhimanshu", icon: Plug }, { label: "YouTube Tutorial", href: "https://www.youtube.com/@TechFixHUB", icon: Youtube }]} />
      </div>
      <div className="border-t border-border bg-secondary px-5 py-5 text-center text-sm text-muted-foreground"><Link to="/" className="font-semibold text-primary hover:underline">HurryCV</Link> Copyright © {copyrightYears} All Rights Reserved. Created with <span aria-label="love" role="img">❤️</span> By <a href="https://technicalhimanshu.in/" target="_blank" rel="noreferrer" className="font-semibold text-primary hover:underline">Technical Himanshu</a>.</div>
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
  return <div className="min-h-screen bg-background text-foreground"><Header /><main>{children}</main><Footer /></div>;
}

export function SectionHeading({ eyebrow, title, copy, centered = false }: { eyebrow: string; title: string; copy?: string; centered?: boolean }) {
  return <div className={centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">{eyebrow}</p><h1 className="mt-3 text-3xl font-extrabold tracking-normal text-foreground sm:text-5xl">{title}</h1>{copy ? <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg">{copy}</p> : null}</div>;
}

export function ResumePreview({ template, compact = false }: { template: Template; compact?: boolean }) {
  return <div className={`template-sheet template-${template.accent} template-layout-${template.layout} ${compact ? "template-compact" : ""}`}>
    <div className="template-topline" />
    <div className="template-name">Avery Morgan</div>
    <div className="template-role">Product Designer</div>
    <div className="template-contact">avery@email.com · Portland, OR · portfolio.example</div>
    <div className="template-rule" />
    <div className="template-label">PROFILE</div>
    <p className="template-copy">Designing thoughtful digital products with clarity, craft, and measurable impact.</p>
    <div className="template-label">EXPERIENCE</div>
    <div className="template-job"><strong>Northstar Studio</strong><span>2022 — Present</span></div>
    <p className="template-copy">Led product direction across research, systems, and launch-ready interfaces.</p>
    <div className="template-job"><strong>Common Ground</strong><span>2019 — 2022</span></div>
    <div className="template-lines"><i /><i /><i /></div>
  </div>;
}

export function TemplateCard({ template }: { template: Template }) {
  return <Link to="/templates/$slug" params={{ slug: template.slug }} className="group block rounded-md border border-border bg-card p-3 transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-card"><ResumePreview template={template} compact /><div className="flex items-start justify-between gap-3 px-1 pb-1 pt-4"><div><p className="font-bold text-foreground">{template.name}</p><p className="mt-1 text-sm text-muted-foreground">{template.category}</p></div><ArrowRight className="mt-1 text-muted-foreground transition group-hover:text-primary" size={18} /></div></Link>;
}

export function HomePage() {
  const featuredTemplate = templates.find((template) => template.slug === "atlas");
  if (!featuredTemplate) return null;
  return <PublicLayout>
    <section className="relative overflow-hidden border-b border-border">
      <div className="absolute inset-0 bg-cover bg-right bg-no-repeat opacity-25 sm:opacity-35" style={{ backgroundImage: "url('/images/hurrycv-hero.jpg')" }} />
      <div className="relative mx-auto grid min-h-[640px] max-w-7xl items-center px-5 py-20 lg:px-8">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card/90 px-3 py-1.5 text-sm font-semibold text-primary"><Sparkles size={16} /> Build with clarity. Apply with confidence.</div>
          <h1 className="mt-6 text-5xl font-extrabold leading-[1.04] tracking-normal text-foreground sm:text-6xl lg:text-7xl">Create Your CV.<br /><span className="text-primary">Get Hired Faster.</span></h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">Build a polished, professional CV that puts your strongest work first—then tailor it for every opportunity with confidence.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Button asChild size="large"><Link to="/templates">Start with a template <ArrowRight size={18} /></Link></Button><Button asChild size="large" variant="secondary"><Link to="/how-it-works">See how it works</Link></Button></div>
          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-muted-foreground"><span className="inline-flex items-center gap-2"><Check size={16} className="text-primary" />No design experience needed</span><span className="inline-flex items-center gap-2"><Check size={16} className="text-primary" />Free to get started</span><span className="inline-flex items-center gap-2"><Check size={16} className="text-primary" />Always editable</span></div>
        </div>
      </div>
    </section>
    <section className="border-b border-border bg-card"><div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 text-sm lg:grid-cols-3 lg:px-8"><div className="flex items-center gap-3 font-semibold text-foreground"><Check className="text-primary" size={20} />Professional layouts, ready to personalise</div><div className="flex items-center gap-3 font-semibold text-foreground"><Check className="text-primary" size={20} />Built for clear, scan-friendly applications</div><div className="flex items-center gap-3 font-semibold text-foreground"><Check className="text-primary" size={20} />Your content stays editable at every step</div></div></section>
    <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8"><div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><SectionHeading eyebrow="Original templates" title="A thoughtful format for every next step." copy="Choose a starting point that makes your experience feel immediately clear." /><Button asChild variant="secondary"><Link to="/templates">View all templates <ArrowRight size={16} /></Link></Button></div><div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{templates.slice(0, 4).map((template) => <TemplateCard template={template} key={template.slug} />)}</div></section>
    <section className="border-y border-border bg-secondary"><div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-[0.85fr_1.15fr] lg:px-8"><SectionHeading eyebrow="Built for momentum" title="Your experience, made easy to shape." copy="HurryCV guides the important details into a clean, professional structure—without boxing you into a one-size-fits-all story." /><div className="grid gap-x-8 gap-y-9 sm:grid-cols-2"><FeatureBlock icon={<FileText />} title="Focused writing" copy="Keep every achievement clear and easy to scan." /><FeatureBlock icon={<Layers3 />} title="Flexible layouts" copy="Pick the structure that feels like your next role." /><FeatureBlock icon={<ShieldCheck />} title="Your story stays yours" copy="Built with care for your personal career information." /><FeatureBlock icon={<Sparkles />} title="Ready to refine" copy="A calm workspace for the details that matter." /></div></div></section>
    <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8"><div className="grid gap-12 lg:grid-cols-2 lg:items-center"><div className="rounded-md border border-border bg-card p-5 shadow-card"><ResumePreview template={featuredTemplate} /></div><div><SectionHeading eyebrow="Simple by design" title="From blank page to polished CV." copy="A better starting point means more time for the work that tells your story." /><ol className="mt-8 grid gap-5">{["Choose a template that fits your direction.", "Add the experience only you can share.", "Refine your CV when every detail feels right."].map((item, index) => <li className="flex gap-4" key={item}><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{index + 1}</span><p className="pt-1 text-base font-semibold text-foreground">{item}</p></li>)}</ol></div></div></section>
    <section className="bg-primary px-5 py-18 text-primary-foreground"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-center"><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary-foreground/75">Ready when you are</p><h2 className="mt-2 text-3xl font-extrabold tracking-normal sm:text-4xl">Make your next application count.</h2></div><Button asChild size="large" variant="secondary"><Link to="/templates">Explore templates <ArrowRight size={18} /></Link></Button></div></section>
  </PublicLayout>;
}

function FeatureBlock({ icon, title, copy }: { icon: ReactNode; title: string; copy: string }) { return <div className="border-l-2 border-primary/30 pl-5"><div className="text-primary">{icon}</div><h3 className="mt-4 font-bold text-foreground">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{copy}</p></div>; }

export function TemplatesPage() { return <PublicLayout><section className="mx-auto max-w-7xl px-5 py-16 lg:px-8"><SectionHeading eyebrow="Template gallery" title="Find a layout that feels like you." copy="Original, professional templates designed to make every line easier to read." centered /><div className="mt-10 flex flex-wrap justify-center gap-2">{["All", "Professional", "Minimal", "Technical", "ATS-friendly", "Creative"].map((category) => <span key={category} className={category === "All" ? "rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground" : "rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-muted-foreground"}>{category}</span>)}</div><div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{templates.map((template) => <TemplateCard template={template} key={template.slug} />)}</div></section></PublicLayout>; }

export function TemplateDetailPage({ template }: { template: Template }) { return <PublicLayout><section className="mx-auto grid max-w-6xl gap-12 px-5 py-14 lg:grid-cols-[1fr_0.8fr] lg:items-center lg:px-8"><div className="rounded-md border border-border bg-secondary p-5 shadow-card"><ResumePreview template={template} /></div><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">{template.category} template</p><h1 className="mt-3 text-5xl font-extrabold tracking-normal">{template.name}</h1><p className="mt-5 text-lg leading-8 text-muted-foreground">{template.description}</p><ul className="mt-7 grid gap-3 text-sm text-muted-foreground">{["Clear information hierarchy", "Original visual structure", "Made for a polished first impression"].map((point) => <li key={point} className="flex items-center gap-3"><Check className="text-primary" size={17} />{point}</li>)}</ul><div className="mt-8 flex flex-wrap gap-3"><Button asChild size="large"><Link to="/templates">Use this template <ArrowRight size={18} /></Link></Button><Button asChild size="large" variant="secondary"><Link to="/templates">Compare templates</Link></Button></div></div></section></PublicLayout>; }

export function InformationPage({ eyebrow, title, copy, children }: { eyebrow: string; title: string; copy: string; children: ReactNode }) { return <PublicLayout><section className="border-b border-border bg-secondary"><div className="mx-auto max-w-7xl px-5 py-16 lg:px-8"><SectionHeading eyebrow={eyebrow} title={title} copy={copy} /></div></section><section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">{children}</section></PublicLayout>; }

export function FeaturePage() { const items = [["Put the right details forward", "Build a CV around meaningful experience, not empty decoration."], ["Choose a clear visual direction", "Original layouts help your work feel immediately readable."], ["Refine at your pace", "A measured process that keeps you in control of your story."], ["Built for every next step", "Students, specialists, leaders, and career changers can start with confidence."]]; return <InformationPage eyebrow="Features" title="Everything you need to tell your story well." copy="A professional CV should feel focused, not complicated."><div className="grid gap-5 md:grid-cols-2">{items.map(([title, detail], index) => <div className="rounded-md border border-border bg-card p-7" key={title}><span className="text-sm font-bold text-primary">0{index + 1}</span><h2 className="mt-5 text-xl font-bold text-foreground">{title}</h2><p className="mt-3 leading-7 text-muted-foreground">{detail}</p></div>)}</div></InformationPage>; }

export function HowItWorksPage() { return <InformationPage eyebrow="How it works" title="A simpler way to build a stronger CV." copy="Choose a direction, write with intention, then refine until it feels ready."><div className="grid gap-6 lg:grid-cols-3">{[["01", "Choose your starting point", "Explore professional templates designed for different paths."], ["02", "Shape your experience", "Turn your achievements into a clear, compelling story."], ["03", "Send it with confidence", "Leave with a CV that is ready for the opportunity ahead."]].map(([number, title, detail]) => <div className="border-t-2 border-primary pt-5" key={number}><p className="text-sm font-bold text-primary">{number}</p><h2 className="mt-4 text-xl font-bold">{title}</h2><p className="mt-3 leading-7 text-muted-foreground">{detail}</p></div>)}</div></InformationPage>; }

export function AboutPage() { return <InformationPage eyebrow="About HurryCV" title="Make the first page work harder for you." copy="HurryCV exists for people who have more to say than a blank document knows how to ask."><div className="grid gap-8 lg:grid-cols-2"><p className="text-lg leading-8 text-muted-foreground">We believe a CV should make room for the work, skills, and direction that make each person distinct. Our job is to make the format feel simple, calm, and professional.</p><div className="rounded-md border-l-4 border-primary bg-secondary p-6"><p className="text-xl font-bold leading-8 text-foreground">“A clear CV can make the next opportunity feel closer.”</p><p className="mt-4 text-sm font-semibold text-primary">By TechnicalHimanshu</p></div></div></InformationPage>; }

export function ContactPage() { return <InformationPage eyebrow="Contact" title="We’re here to help you move forward." copy="Have a question about HurryCV? Send a message and we’ll get back to you."><div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]"><div><h2 className="text-xl font-bold">Start a conversation</h2><p className="mt-3 leading-7 text-muted-foreground">For product questions, feedback, and support requests, use the form. Contact messages will be connected in a later phase.</p></div><form className="grid gap-4 rounded-md border border-border bg-card p-6"><label className="grid gap-2 text-sm font-semibold">Name<input className="h-11 rounded-md border border-input bg-background px-3 text-foreground outline-none focus:ring-2 focus:ring-ring" placeholder="Your name" /></label><label className="grid gap-2 text-sm font-semibold">Email<input type="email" className="h-11 rounded-md border border-input bg-background px-3 text-foreground outline-none focus:ring-2 focus:ring-ring" placeholder="you@example.com" /></label><label className="grid gap-2 text-sm font-semibold">Message<textarea className="min-h-32 rounded-md border border-input bg-background p-3 text-foreground outline-none focus:ring-2 focus:ring-ring" placeholder="How can we help?" /></label><Button type="button">Send message <ArrowRight size={16} /></Button></form></div></InformationPage>; }

export function FaqPage() { const faqs = [["Is HurryCV free to use?", "HurryCV is planned as a free way to create a polished CV at launch."], ["Do I need design experience?", "No. The templates give your content a professional structure from the start."], ["Can I choose a different template later?", "Yes. The planned builder keeps your information separate from your chosen layout."], ["Will my CV work internationally?", "The planned experience supports A4 and US Letter, with optional personal fields so you can choose what is appropriate for your target country."]]; return <InformationPage eyebrow="FAQ" title="Questions, answered." copy="The essentials for starting with confidence."><div className="mx-auto max-w-3xl divide-y divide-border border-y border-border">{faqs.map(([question, answer]) => <details className="group py-5" key={question}><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-foreground">{question}<ChevronDown className="shrink-0 text-primary transition group-open:rotate-180" size={20} /></summary><p className="max-w-2xl pt-3 leading-7 text-muted-foreground">{answer}</p></details>)}</div></InformationPage>; }

export function LegalPage({ title, updated, sections }: { title: string; updated: string; sections: { heading: string; content: string }[] }) { return <InformationPage eyebrow="Legal" title={title} copy={`Last updated: ${updated}`}><article className="mx-auto max-w-3xl"><p className="mb-8 leading-7 text-muted-foreground">This Phase 1 legal content describes the public website. It will be expanded before account, upload, and payment features are released.</p><div className="grid gap-8">{sections.map((section) => <section key={section.heading}><h2 className="text-xl font-bold text-foreground">{section.heading}</h2><p className="mt-3 leading-7 text-muted-foreground">{section.content}</p></section>)}</div></article></InformationPage>; }