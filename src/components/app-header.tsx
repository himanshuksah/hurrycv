import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Crown, LayoutDashboard, LogOut, Menu, Plus, ShieldCheck, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { CurrencySwitcher } from "@/components/currency-switcher";
import { supabase } from "@/integrations/supabase/client";
import defaultProfileAvatar from "@/assets/hurrycv-default-profile.png.asset.json";
import hurrycvLogo from "@/assets/hurrycv-logo-transparent.png.asset.json";

type HeaderVariant = "public" | "workspace";

const publicLinks = [
  { to: "/templates" as const, label: "Templates" },
  { to: "/pricing" as const, label: "Pricing" },
  { to: "/features" as const, label: "Features" },
  { to: "/how-it-works" as const, label: "How it works" },
  { to: "/faq" as const, label: "FAQ" },
];

const workspaceLinks = [
  { to: "/dashboard" as const, label: "My CVs", icon: LayoutDashboard },
];

export function SiteBrand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <Link to="/" className={`grid shrink-0 place-items-center transition-all duration-200 ${compact ? "h-10 w-12" : "h-14 w-16"}`} aria-label="HurryCV home"><img src={hurrycvLogo.url} alt="" className="h-full w-full object-contain" /></Link>
      <span className="grid leading-none">
        <Link to="/" className={`font-extrabold tracking-normal text-foreground transition-all duration-200 ${compact ? "text-lg" : "text-xl"}`} aria-label="HurryCV home">HurryCV</Link>
         <a href="https://technicalhimanshu.in" target="_blank" rel="noreferrer" className={`font-semibold text-muted-foreground hover:text-primary ${compact ? "mt-1 text-[0.65rem]" : "mt-1.5 text-xs"}`}>by Technical Himanshu</a>
      </span>
    </div>
  );
}

export function AppHeader({ variant }: { variant: HeaderVariant }) {
  const [open, setOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [userAvatar, setUserAvatar] = useState("");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isWorkspace = variant === "workspace";

  useEffect(() => {
    if (!isWorkspace) return;
    let active = true;
    void supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const avatar = data.user.user_metadata["avatar_url"] ?? data.user.user_metadata["picture"];
      if (active) setUserAvatar(typeof avatar === "string" ? avatar : "");
      const { data: hasAdminRole } = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
      if (active) setIsAdmin(hasAdminRole === true);
    });
    return () => { active = false; };
  }, [isWorkspace]);

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 20);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  const links = isWorkspace ? workspaceLinks : publicLinks;

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
      <div className={`mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 transition-[height] duration-200 lg:px-8 ${isScrolled ? "h-15" : "h-20"}`}>
        <div className="flex min-w-0 items-center gap-6">
          <SiteBrand compact={isScrolled} />
        </div>
        <div className="hidden min-w-0 items-center justify-end gap-4 md:flex">
        <nav className="hidden items-center gap-1 lg:flex" aria-label={isWorkspace ? "Workspace navigation" : "Main navigation"}>
          {links.map((item) => {
            const Icon = "icon" in item ? item.icon : undefined;
            return (
              <Link key={item.to} to={item.to} activeOptions={{ exact: item.to === "/dashboard" }} activeProps={{ className: "bg-accent text-primary" }} inactiveProps={{ className: "text-muted-foreground" }} className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition hover:bg-accent hover:text-foreground">
                {Icon ? <Icon size={16} /> : null}{item.label}
              </Link>
            );
          })}
          {isWorkspace && isAdmin ? <Link to="/admin" activeProps={{ className: "bg-accent text-primary" }} inactiveProps={{ className: "text-muted-foreground" }} className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition hover:bg-accent hover:text-foreground"><ShieldCheck size={16} />Admin</Link> : null}
        </nav>
        <div className="flex items-center gap-2"><CurrencySwitcher />
          {isWorkspace ? <div className="group relative"><Button asChild variant="secondary" size="icon" className="h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-background bg-accent p-0 shadow-card ring-1 ring-border"><Link to="/settings" aria-label="Account"><img src={userAvatar || defaultProfileAvatar.url} alt={userAvatar ? "Your profile" : "Default profile"} className="block aspect-square h-full w-full rounded-full object-cover" /></Link></Button><div className="absolute right-0 top-full z-40 hidden w-44 pt-2 group-hover:block group-focus-within:block"><div className="grid border border-border bg-popover p-1 shadow-card"><Link to="/plan" className="flex items-center gap-2 rounded-sm px-3 py-2 text-sm font-medium text-popover-foreground hover:bg-accent"><Crown size={16} />Premium plan</Link><Link to="/settings" className="flex items-center gap-2 rounded-sm px-3 py-2 text-sm font-medium text-popover-foreground hover:bg-accent"><UserRound size={16} />Settings</Link><Button variant="text" size="sm" className="justify-start rounded-sm px-3 text-destructive hover:bg-accent hover:text-destructive" onClick={() => void signOut()}><LogOut size={16} />Logout</Button></div></div></div> : <><Button asChild variant="text"><Link to="/auth">Sign in</Link></Button><Button asChild><Link to="/templates">Create my CV <Plus size={16} /></Link></Button></>}
        </div>
        </div>
        <Button variant="secondary" size="icon" className="md:hidden" aria-label="Toggle navigation" onClick={() => setOpen((value) => !value)}>
          {open ? <X size={19} /> : <Menu size={19} />}
        </Button>
      </div>
      {open ? (
        <nav className="border-t border-border bg-background px-5 py-4 md:hidden" aria-label={isWorkspace ? "Workspace navigation" : "Main navigation"}>
          <div className="mx-auto grid max-w-7xl gap-1">
            {links.map((item) => {
              const Icon = "icon" in item ? item.icon : undefined;
              return <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium hover:bg-accent">{Icon ? <Icon size={17} /> : null}{item.label}</Link>;
            })}
            {isWorkspace ? <>{isAdmin ? <Link to="/admin" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium hover:bg-accent"><ShieldCheck size={17} />Admin</Link> : null}<Link to="/plan" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium hover:bg-accent"><Crown size={17} />Premium plan</Link><Link to="/settings" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium hover:bg-accent"><UserRound size={17} />Account</Link><Button variant="text" className="mt-1 justify-start" onClick={() => void signOut()}><LogOut size={17} />Sign out</Button></> : <><Link to="/auth" onClick={() => setOpen(false)} className="rounded-md px-3 py-3 text-sm font-medium hover:bg-accent">Sign in</Link><Button asChild className="mt-2"><Link to="/templates" onClick={() => setOpen(false)}>Create my CV <Plus size={17} /></Link></Button></>}
          </div>
        </nav>
      ) : null}
    </header>
  );
}