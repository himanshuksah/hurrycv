import { Link, useNavigate } from "@tanstack/react-router";
import { CheckCircle2, Eye, EyeOff, FileText, LockKeyhole, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import { AppHeader } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Footer } from "@/components/public-site";
import { canUseExistingRecoverySession, getResetLinkState, validateSignUp, type ResetLinkState } from "@/lib/auth-data";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";

function GoogleMark() {
  return <svg aria-hidden="true" className="h-[18px] w-[18px]" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>;
}

function AuthIntroduction({ reset = false }: { reset?: boolean }) {
  const highlights = reset
    ? ["Keep your account protected", "Return to your saved CVs quickly"]
    : ["Choose a polished starting point", "Refine every detail with confidence", "Keep your work private and secure"];

  return <div className="auth-intro-entry max-w-xl"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">{reset ? "Account security" : "HurryCV workspace"}</p><h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-normal sm:text-5xl">{reset ? "Get back to your career story." : "A better way to present your best work."}</h1><p className="mt-5 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">{reset ? "Choose a new password, then continue building the CV that helps you stand out." : "Create, refine, and keep every version of your CV ready for the next opportunity."}</p><div className="mt-8 grid gap-4">{highlights.map((copy, index) => { const Icon = index === 0 ? FileText : index === 1 ? Sparkles : ShieldCheck; return <div className="flex items-center gap-3 text-sm font-semibold text-foreground" key={copy}><span className="grid h-9 w-9 place-items-center rounded-md bg-accent text-primary"><Icon size={18} /></span>{copy}</div>; })}</div></div>;
}

function AuthShell({ children, reset = false }: { children: ReactNode; reset?: boolean }) {
  return <div className="flex min-h-screen flex-col bg-secondary text-foreground"><AppHeader variant="public" /><main className="flex flex-1 items-center px-5 py-12 sm:py-16"><div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1fr_0.86fr] lg:gap-20"><AuthIntroduction reset={reset} /><div className="w-full max-w-md justify-self-center lg:justify-self-end">{children}</div></div></main><Footer /></div>;
}

export function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"sign-in" | "sign-up" | "recovery">("sign-in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => { if (data.user) void navigate({ to: "/dashboard", replace: true }); });
  }, [navigate]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    if (mode === "sign-up") {
      const validation = validateSignUp({ name, email, password, confirmPassword });
      if (!validation.success) { toast.error(validation.error.issues[0]?.message ?? "Please check your details."); return; }
    } else if (!email.trim()) { toast.error("Enter your email address."); return; } else if (mode !== "recovery" && password.length < 8) { toast.error("Use at least 8 characters for your password."); return; }
    setBusy(true);
    try {
      if (mode === "recovery") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        setMessage("If an account exists for this email, a password-reset link is on its way.");
        return;
      }
      if (mode === "sign-up") {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: window.location.origin, data: { display_name: name.trim() } } });
        if (error) throw error;
        if (!data.session) { setMessage("Check your email to confirm your account, then return to sign in."); return; }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      await navigate({ to: "/dashboard" });
    } catch (error) { toast.error(error instanceof Error ? error.message : "We could not complete that request."); } finally { setBusy(false); }
  }

  async function socialSignIn() {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (result.error) { toast.error(result.error.message); setBusy(false); return; }
    if (!result.redirected) await navigate({ to: "/dashboard" });
  }

  const title = mode === "sign-up" ? "Create your account" : mode === "recovery" ? "Reset your password" : "Welcome back";
  const subtitle = mode === "sign-up" ? "Start shaping your next opportunity." : mode === "recovery" ? "We’ll help you get back to your CVs." : "Pick up where your career story left off.";

  return <AuthShell><section className="auth-card-entry rounded-md border border-border bg-card p-6 shadow-card sm:p-8"><div className="flex h-11 rounded-md border border-border bg-secondary p-1"><Button type="button" size="sm" variant={mode === "sign-in" ? "secondary" : "text"} className="flex-1" onClick={() => { setMode("sign-in"); setMessage(null); }}>Sign in</Button><Button type="button" size="sm" variant={mode === "sign-up" ? "secondary" : "text"} className="flex-1" onClick={() => { setMode("sign-up"); setMessage(null); }}>Create account</Button></div><h2 className="mt-7 text-3xl font-extrabold tracking-normal">{title}</h2><p className="mt-3 leading-7 text-muted-foreground">{subtitle}</p>{message ? <p className="mt-5 rounded-md border border-primary/20 bg-accent p-3 text-sm leading-6 text-foreground">{message}</p> : null}<form className="mt-7 grid gap-4" onSubmit={submit}>{mode === "sign-up" ? <div className="grid gap-2"><Label htmlFor="name">Name</Label><div className="relative"><UserRound aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={17} /><Input id="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className="pl-10" placeholder="Your full name" required /></div></div> : null}<div className="grid gap-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></div>{mode !== "recovery" ? <div className="grid gap-2"><Label htmlFor="password">Password</Label><div className="relative"><Input id="password" type={showPassword ? "text" : "password"} autoComplete={mode === "sign-up" ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} className="pr-11" placeholder="At least 8 characters" required /><Button type="button" variant="ghost" size="icon" className="absolute right-0 top-0 h-9 min-h-9 w-10" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</Button></div></div> : null}{mode === "sign-up" ? <div className="grid gap-2"><Label htmlFor="confirm-password">Confirm password</Label><div className="relative"><Input id="confirm-password" type={showConfirmation ? "text" : "password"} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="pr-11" placeholder="Re-enter your password" required /><Button type="button" variant="ghost" size="icon" className="absolute right-0 top-0 h-9 min-h-9 w-10" aria-label={showConfirmation ? "Hide password" : "Show password confirmation"} onClick={() => setShowConfirmation((value) => !value)}>{showConfirmation ? <EyeOff size={17} /> : <Eye size={17} />}</Button></div></div> : null}<Button type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "sign-up" ? "Create account" : mode === "recovery" ? "Send reset link" : "Sign in"}</Button></form>{mode !== "recovery" ? <><div className="my-6 flex items-center gap-3 text-xs text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">or</div><Button type="button" variant="outline" disabled={busy} className="w-full border-google-button-border bg-google-button font-google font-medium text-google-button-foreground hover:bg-google-button-hover" onClick={() => void socialSignIn()}><GoogleMark />Continue with Google</Button></> : null}<div className="mt-7 flex flex-wrap items-center justify-center gap-1 text-center text-sm text-muted-foreground">{mode === "sign-in" ? <><Button type="button" size="sm" variant="text" onClick={() => setMode("recovery")}>Forgot your password?</Button><span>·</span><Button type="button" size="sm" variant="text" onClick={() => setMode("sign-up")}>Create an account</Button></> : <Button type="button" size="sm" variant="text" onClick={() => { setMode("sign-in"); setMessage(null); }}>Back to sign in</Button>}</div><div className="mt-7 grid gap-3 border-t border-border pt-6 text-sm text-muted-foreground"><span className="flex items-center gap-3"><ShieldCheck className="text-primary" size={18} /> Your account and CVs stay private.</span><span className="flex items-center gap-3"><CheckCircle2 className="text-primary" size={18} /> Continue editing whenever you are ready.</span></div></section><p className="mx-auto mt-5 max-w-sm text-center text-xs leading-5 text-muted-foreground">By continuing, you agree to the <Link to="/terms" className="text-primary hover:underline">Terms</Link> and <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.</p></AuthShell>;
}

export function ResetPasswordPage() {
  const recoveryMarkerKey = "hurrycv-password-recovery";
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [resetLinkState, setResetLinkState] = useState<ResetLinkState>("invalid");

  useEffect(() => {
    const linkState = getResetLinkState(window.location.hash);
    setResetLinkState(linkState);
    void supabase.auth.getSession().then(({ data }) => {
      const hasRecoveryMarker = window.localStorage.getItem(recoveryMarkerKey) === "true";
      if (canUseExistingRecoverySession(linkState, Boolean(data.session), hasRecoveryMarker)) setResetLinkState("ready");
    });
    const { data } = supabase.auth.onAuthStateChange((event) => { if (event === "PASSWORD_RECOVERY") { window.localStorage.setItem(recoveryMarkerKey, "true"); setResetLinkState("ready"); } });
    return () => data.subscription.unsubscribe();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password.length < 8) { toast.error("Use at least 8 characters for your new password."); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    window.localStorage.removeItem(recoveryMarkerKey);
    toast.success("Your password has been updated.");
    await navigate({ to: "/dashboard" });
  }

  const message = resetLinkState === "expired" ? "This password-reset link has expired or has already been used. If this tab was opened from the latest link, return to it and choose your new password. Otherwise, request a new link." : "Open the password-reset link from your email to choose a new password.";

  return <AuthShell reset><section className="auth-card-entry rounded-md border border-border bg-card p-6 shadow-card sm:p-8"><LockKeyhole className="text-primary" size={28} /><h2 className="mt-5 text-3xl font-extrabold">Choose a new password</h2>{resetLinkState === "ready" ? <form className="mt-6 grid gap-4" onSubmit={submit}><div className="grid gap-2"><Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></div><Button type="submit" disabled={busy}>{busy ? "Updating…" : "Update password"}</Button></form> : <div className="mt-4 grid gap-5"><p className="leading-7 text-muted-foreground">{message}</p>{resetLinkState === "expired" ? <Button asChild><Link to="/auth">Request a new reset link</Link></Button> : null}</div>}</section></AuthShell>;
}