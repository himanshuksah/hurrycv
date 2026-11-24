import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Crown, LoaderCircle, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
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
  return <main className="workspace-page min-h-screen bg-surface"><WorkspaceHeader /><section className="mx-auto max-w-5xl px-5 py-12 sm:py-16"><p className="text-sm font-bold text-primary">Your plan</p><div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-5"><div className="min-w-0"><h1 className="text-3xl font-extrabold sm:text-4xl">Choose how HurryCV grows with you.</h1><p className="mt-3 max-w-2xl leading-7 text-muted-foreground">Every account starts on Free Forever. Premium is a one-time {price} lifetime upgrade with access to every template.</p></div><Button asChild className="shrink-0" variant="outline"><Link to="/pricing">Compare plans</Link></Button></div><div className="mt-10 grid gap-5 lg:grid-cols-[0.85fr_1.15fr]"><section className="border border-primary bg-card p-7 shadow-card"><span className="grid h-11 w-11 place-items-center rounded-md bg-accent text-primary">{premium ? <Crown size={20} /> : <Check size={20} />}</span><p className="mt-6 text-sm font-bold uppercase tracking-[0.14em] text-primary">Current plan</p><h2 className="mt-2 text-3xl font-extrabold">{premium ? "Premium" : "Free Forever"}</h2><p className="mt-4 leading-7 text-muted-foreground">{premium ? "Premium access is active, including every free and paid template." : "Build, edit, import, and download polished CVs for free."}</p><p className="mt-6 text-sm text-muted-foreground">Updated {current.updatedAt ? new Date(current.updatedAt).toLocaleDateString() : "today"}</p></section><section className="border border-border bg-card p-7"><div className="flex items-start gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-accent text-primary"><Sparkles size={20} /></span><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Premium</p><h2 className="mt-2 text-2xl font-extrabold">Be first in line for what is next.</h2><p className="mt-3 leading-7 text-muted-foreground">Premium is {price} for lifetime access to every free and paid template in the HurryCV collection.</p></div></div><ul className="mt-6 grid gap-3 text-sm">{["Everything included with Free Forever", "Every free and paid template", "One-time lifetime access", "Every free and paid template"].map((item) => <li className="flex gap-3" key={item}><Check className="shrink-0 text-primary" size={17} />{item}</li>)}</ul>{pending ? <div className="mt-7 border-l-2 border-primary bg-secondary p-4"><p className="font-bold">Premium request pending</p><p className="mt-1 text-sm leading-6 text-muted-foreground">Checkout will open once payment setup is confirmed.</p></div> : premium ? <div className="mt-7 border-l-2 border-primary bg-secondary p-4"><p className="font-bold">Premium is active</p><p className="mt-1 text-sm text-muted-foreground">You can use every free and paid template.</p></div> : <Button className="mt-7" disabled={!canRequest || requesting} onClick={() => void upgrade()}>{requesting ? <LoaderCircle className="animate-spin" size={17} /> : <Crown size={17} />}{requesting ? "Submitting…" : "Request {price} lifetime Premium"}</Button>}</section></div></section></main>;
}