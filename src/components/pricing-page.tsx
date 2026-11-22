import { Link } from "@tanstack/react-router";
import { Check, Crown, Sparkles } from "lucide-react";
import type { ReactNode } from "react";

import { AppHeader } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/public-site";
import { useCurrencyPreference } from "@/components/currency-switcher";
import { premiumLifetimePrice } from "@/lib/currency-data";

const freeBenefits = ["Professional CV templates", "Import, edit, and rebuild your CV", "Full A4 PDF downloads", "Private CV workspace"];
const premiumBenefits = ["Everything in Free Forever", "Access to every free and paid template", "Lifetime access with one payment", "Priority access to new Premium tools"];

export function PricingPage() {
  const { currency } = useCurrencyPreference();
  const price = premiumLifetimePrice(currency);
  return <div className="min-h-screen bg-background text-foreground"><AppHeader variant="public" /><main><section className="border-b border-border bg-secondary"><div className="mx-auto max-w-7xl px-5 py-16 text-center lg:px-8"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Simple plans</p><h1 className="mt-3 text-4xl font-extrabold sm:text-5xl">Start free. Upgrade for life.</h1><p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">Every HurryCV account begins with Free Forever, so you can build a polished CV without a trial or payment step.</p></div></section><section className="mx-auto grid max-w-5xl gap-5 px-5 py-14 md:grid-cols-2 lg:px-8"><PlanCard icon={<Check size={20} />} name="Free Forever" detail="Your default plan" benefits={freeBenefits} action={<Button asChild className="w-full" variant="outline"><Link to="/auth">Create a free account</Link></Button>} /><PlanCard icon={<Crown size={20} />} name="Premium" detail={`${price} one-time · lifetime access`} benefits={premiumBenefits} featured action={<Button asChild className="w-full"><Link to="/plan">Unlock Premium for {price}</Link></Button>} /></section><section className="border-y border-border bg-secondary"><div className="mx-auto grid max-w-5xl gap-6 px-5 py-10 md:grid-cols-[auto_1fr] md:items-center lg:px-8"><span className="grid h-11 w-11 place-items-center rounded-md bg-accent text-primary"><Sparkles size={21} /></span><div><h2 className="text-xl font-extrabold">One payment. Full template access.</h2><p className="mt-2 leading-7 text-muted-foreground">Premium is {price} for lifetime access to every free and paid template. Checkout will open once payment setup is confirmed.</p></div></div></section></main><Footer /></div>;
}

function PlanCard({ icon, name, detail, benefits, action, featured = false }: { icon: ReactNode; name: string; detail: string; benefits: string[]; action: ReactNode; featured?: boolean }) {
  return <article className={`border p-7 ${featured ? "border-primary bg-card shadow-card" : "border-border bg-card"}`}><span className="grid h-11 w-11 place-items-center rounded-md bg-accent text-primary">{icon}</span><p className="mt-6 text-sm font-bold uppercase tracking-[0.14em] text-primary">{detail}</p><h2 className="mt-2 text-3xl font-extrabold">{name}</h2><p className="mt-5 text-sm leading-6 text-muted-foreground">{name === "Free Forever" ? "Build and download your CV at no cost." : "One lifetime payment unlocks access to every free and paid template."}</p><ul className="mt-6 grid gap-3">{benefits.map((benefit) => <li key={benefit} className="flex gap-3 text-sm"><Check className="mt-0.5 shrink-0 text-primary" size={17} />{benefit}</li>)}</ul><div className="mt-8">{action}</div></article>;
}