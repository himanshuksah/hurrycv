import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Crown, FileCheck2, LoaderCircle, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { WorkspaceHeader } from "@/components/cv-workspace";
import { Button } from "@/components/ui/button";
import { canRequestPremiumUpgrade } from "@/lib/plan-data";
import { useCurrencyPreference } from "@/components/currency-switcher";
import { premiumLifetimePrice } from "@/lib/currency-data";
import { getCurrentPlan, requestPremiumUpgrade } from "@/lib/plan.functions";

type CurrentPlan = Awaited<ReturnType<typeof getCurrentPlan>>;

export function PlanPage() {
  const fetchPlan = useServerFn(getCurrentPlan);
  const requestUpgrade = useServerFn(requestPremiumUpgrade);
  const [current, setCurrent] = useState<CurrentPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);
  const { currency } = useCurrencyPreference();
  const price = premiumLifetimePrice(currency);
  useEffect(() => { void fetchPlan().then(setCurrent).catch(() => toast.error("Your plan details could not be loaded.")).finally(() => setLoading(false)); }, [fetchPlan]);
  async function upgrade() { setRequesting(true); try { const request = await requestUpgrade(); setCurrent((plan) => plan ? { ...plan, request } : plan); toast.success("Your Premium request has been submitted."); } catch (error) { toast.error(error instanceof Error ? error.message : "Your Premium request could not be submitted."); } finally { setRequesting(false); } }
  if (loading || !current) return <main className="grid min-h-screen place-items-center bg-secondary text-muted-foreground"><LoaderCircle className="animate-spin" /></main>;
  const pending = current.request?.status === "pending";
  const canRequest = canRequestPremiumUpgrade(current.plan, pending);
  const premium = current.plan === "premium";
  return <main className="workspace-page min-h-screen bg-surface"><WorkspaceHeader /><section className="mx-auto max-w-6xl px-5 py-10 sm:py-14"><div className="grid gap-5 border-b border-border pb-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end"><div className="min-w-0"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Your plan</p><h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Clear access. No recurring fees.</h1><p className="mt-3 max-w-2xl leading-7 text-muted-foreground">Every account starts on Free Forever. Premium is a single {price} payment for lifetime access to the entire template collection.</p></div><Button asChild className="shrink-0" variant="outline"><Link to="/pricing">Compare plans</Link></Button></div><div className="mt-8 grid gap-5 lg:grid-cols-[0.85fr_1.15fr]"><section className="border border-primary bg-card p-6 shadow-card sm:p-7"><span className="grid h-11 w-11 place-items-center rounded-md bg-accent text-primary">{premium ? <Crown size={20} /> : <Check size={20} />}</span><p className="mt-6 text-sm font-bold uppercase tracking-[0.14em] text-primary">Current plan</p><h2 className="mt-2 text-3xl font-extrabold">{premium ? "Premium" : "Free Forever"}</h2><p className="mt-4 leading-7 text-muted-foreground">{premium ? "Premium is active on this account, including every free and paid template." : "Create, edit, import, make Live, share, and download as PDF without a trial."}</p><div className="mt-6 border-t border-border pt-5 text-sm text-muted-foreground"><p>Plan updated {current.updatedAt ? new Date(current.updatedAt).toLocaleDateString() : "today"}</p><p className="mt-2 font-semibold text-foreground">{premium ? "All template access is ready." : "Your Free Forever access remains available."}</p></div></section><section className="border border-border bg-card p-6 sm:p-7"><div className="flex items-start gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-accent text-primary"><Sparkles size={20} /></span><div className="min-w-0"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Premium lifetime</p><h2 className="mt-2 text-2xl font-extrabold">Every design, one simple upgrade.</h2><p className="mt-3 leading-7 text-muted-foreground">Premium is {price} once. It adds every current and future Premium template to this account for life.</p></div></div><ul className="mt-6 grid gap-3 text-sm">{["Everything included with Free Forever", "Every free and Premium template", "One-time payment with no monthly renewal", "Lifetime access on this account"].map((item) => <li className="flex gap-3" key={item}><Check className="shrink-0 text-primary" size={17} />{item}</li>)}</ul>{pending ? <div className="mt-7 border-l-2 border-primary bg-secondary p-4"><p className="font-bold">Premium request received</p><p className="mt-1 text-sm leading-6 text-muted-foreground">Your access request is under review. Your Free Forever tools remain available while you wait.</p></div> : premium ? <div className="mt-7 border-l-2 border-primary bg-secondary p-4"><p className="font-bold">Premium is active</p><p className="mt-1 text-sm text-muted-foreground">You can choose any template whenever you create or edit a CV.</p></div> : <Button className="mt-7" disabled={!canRequest || requesting} onClick={() => void upgrade()}>{requesting ? <LoaderCircle className="animate-spin" size={17} /> : <Crown size={17} />}{requesting ? "Sending request…" : `Request ${price} lifetime Premium`}</Button>}</section></div><section className="mt-8 grid gap-4 border border-border bg-card p-5 sm:grid-cols-3"><PlanDetail icon={<FileCheck2 size={19} />} title="Start free" copy="Build, import, share, and download your CV whenever you need." /><PlanDetail icon={<Sparkles size={19} />} title="Request access" copy="Send a Premium request from this page when you want every design." /><PlanDetail icon={<ShieldCheck size={19} />} title="Keep it for life" copy="Once Premium is approved, the template access stays with your account." /></section></section></main>;
}

function PlanDetail({ icon, title, copy }: { icon: ReactNode; title: string; copy: string }) {
  return <div className="border-l-2 border-primary pl-4"><span className="text-primary">{icon}</span><h2 className="mt-3 font-extrabold text-foreground">{title}</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">{copy}</p></div>;
}