import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { ArrowLeft, CheckCircle2, FileCheck2, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";

function AuthBrand() {
  return <Link to="/" className="inline-flex items-center gap-3" aria-label="HurryCV home"><span className="grid h-10 w-10 place-items-center rounded-md bg-primary text-primary-foreground shadow-brand"><FileCheck2 size={20} /></span><span><span className="block text-lg font-extrabold leading-none text-foreground">HurryCV</span><span className="mt-1 block text-xs font-semibold text-muted-foreground">by Technical Himanshu</span></span></Link>;
}

function GoogleMark() {
  return <svg aria-hidden="true" className="h-[18px] w-[18px]" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>;
}

export function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"sign-in" | "sign-up" | "recovery">("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) void navigate({ to: "/dashboard", replace: true });
    });
  }, [navigate]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    if (!email.trim()) { toast.error("Enter your email address."); return; }
    if (mode !== "recovery" && password.length < 8) { toast.error("Use at least 8 characters for your password."); return; }
    setBusy(true);
    try {
      if (mode === "recovery") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        setMessage("If an account exists for this email, a password-reset link is on its way.");
        return;
      }
      if (mode === "sign-up") {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
        if (error) throw error;
        if (!data.session) { setMessage("Check your email to confirm your account, then return to sign in."); return; }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      await navigate({ to: "/dashboard" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "We could not complete that request.");
    } finally {
      setBusy(false);
    }
  }

  async function socialSignIn(provider: "google" | "lovable") {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
    if (result.error) { toast.error(result.error.message); setBusy(false); return; }
    if (!result.redirected) await navigate({ to: "/dashboard" });
  }

  const title = mode === "sign-up" ? "Create your account" : mode === "recovery" ? "Reset your password" : "Welcome back";
  const subtitle = mode === "sign-up" ? "Start shaping your next opportunity." : mode === "recovery" ? "We’ll help you get back to your CVs." : "Pick up where your career story left off.";
  return <main className="min-h-screen bg-secondary px-5 py-8 sm:py-12"><div className="mx-auto max-w-md"><AuthBrand /><section className="mt-10 rounded-md border border-border bg-card p-6 shadow-card sm:p-8"><Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary"><ArrowLeft size={16} /> Back to HurryCV</Link><h1 className="mt-7 text-3xl font-extrabold tracking-normal">{title}</h1><p className="mt-3 leading-7 text-muted-foreground">{subtitle}</p>{message ? <p className="mt-5 rounded-md border border-primary/20 bg-accent p-3 text-sm leading-6 text-foreground">{message}</p> : null}<form className="mt-7 grid gap-4" onSubmit={submit}><div className="grid gap-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></div>{mode !== "recovery" ? <div className="grid gap-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" autoComplete={mode === "sign-up" ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" required /></div> : null}<Button type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "sign-up" ? "Create account" : mode === "recovery" ? "Send reset link" : "Sign in"}</Button></form>{mode !== "recovery" ? <><div className="my-6 flex items-center gap-3 text-xs text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">or</div><div className="grid gap-3"><Button type="button" variant="outline" disabled={busy} onClick={() => void socialSignIn("google")}><GoogleMark />Continue with Google</Button><Button type="button" variant="outline" disabled={busy} onClick={() => void socialSignIn("lovable")}><LovableMark />Continue with Lovable</Button></div></> : null}<div className="mt-7 flex flex-wrap items-center justify-center gap-1 text-center text-sm text-muted-foreground">{mode === "sign-in" ? <><Button type="button" size="sm" variant="text" onClick={() => setMode("recovery")}>Forgot your password?</Button><span>·</span><Button type="button" size="sm" variant="text" onClick={() => setMode("sign-up")}>Create an account</Button></> : <Button type="button" size="sm" variant="text" onClick={() => setMode("sign-in")}>Back to sign in</Button>}</div></section><p className="mx-auto mt-5 max-w-sm text-center text-xs leading-5 text-muted-foreground">By continuing, you agree to the <Link to="/terms" className="text-primary hover:underline">Terms</Link> and <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.</p></div></main>;
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [validRecovery, setValidRecovery] = useState(false);

  useEffect(() => { setValidRecovery(new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery"); }, []);
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if (password.length < 8) { toast.error("Use at least 8 characters for your new password."); return; } setBusy(true); const { error } = await supabase.auth.updateUser({ password }); setBusy(false); if (error) { toast.error(error.message); return; } toast.success("Your password has been updated."); await navigate({ to: "/dashboard" }); }

  return <main className="min-h-screen bg-secondary px-5 py-8 sm:py-12"><div className="mx-auto max-w-md"><AuthBrand /><section className="mt-10 rounded-md border border-border bg-card p-6 shadow-card sm:p-8"><LockKeyhole className="text-primary" size={28} /><h1 className="mt-5 text-3xl font-extrabold">Choose a new password</h1>{validRecovery ? <form className="mt-6 grid gap-4" onSubmit={submit}><div className="grid gap-2"><Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></div><Button type="submit" disabled={busy}>{busy ? "Updating…" : "Update password"}</Button></form> : <p className="mt-4 leading-7 text-muted-foreground">Open the password-reset link from your email to choose a new password.</p>}</section></div></main>;
}

export function DashboardPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  useEffect(() => { void supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? "")); }, []);
  async function signOut() { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); await navigate({ to: "/auth", replace: true }); }
  return <main className="min-h-screen bg-secondary"><header className="border-b border-border bg-background"><div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4"><AuthBrand /><Button variant="secondary" onClick={() => void signOut()}>Sign out</Button></div></header><section className="mx-auto max-w-6xl px-5 py-14"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Your workspace</p><h1 className="mt-3 text-4xl font-extrabold tracking-normal">Welcome to HurryCV.</h1><p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">{email ? `You’re signed in as ${email}.` : "Your account is secure and ready."} Your CV dashboard arrives in the next product phase.</p><div className="mt-10 grid gap-5 md:grid-cols-3"><DashboardNote icon={<CheckCircle2 />} title="Account ready" copy="Your profile is created automatically when you register." /><DashboardNote icon={<ShieldCheck />} title="Protected access" copy="Your account information is scoped to your secure session." /><DashboardNote icon={<Mail />} title="Email verification" copy="Confirm your email to activate a new account." /></div></section></main>;
}

function DashboardNote({ icon, title, copy }: { icon: ReactNode; title: string; copy: string }) { return <div className="rounded-md border border-border bg-card p-5"><div className="text-primary">{icon}</div><h2 className="mt-4 font-bold">{title}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{copy}</p></div>; }