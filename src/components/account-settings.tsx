import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Download, LoaderCircle, ShieldAlert, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WorkspaceHeader } from "@/components/cv-workspace";
import { cancelDeletionRequest, exportAccountData, getDeletionRequest, requestAccountDeletion } from "@/lib/account.functions";
import { deletionConfirmation } from "@/lib/account-data";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "@tanstack/react-router";

type ExportData = Awaited<ReturnType<typeof exportAccountData>>;
type DeletionRequest = Awaited<ReturnType<typeof getDeletionRequest>>;

export function AccountSettingsPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const getExport = useServerFn(exportAccountData); const getRequest = useServerFn(getDeletionRequest); const requestDeletion = useServerFn(requestAccountDeletion); const cancelRequest = useServerFn(cancelDeletionRequest);
  const [preparedExport, setPreparedExport] = useState<ExportData | null>(null); const [request, setRequest] = useState<DeletionRequest>(null); const [confirmation, setConfirmation] = useState(""); const [busy, setBusy] = useState<"export" | "request" | "cancel" | null>(null);
  useEffect(() => { void getRequest().then(setRequest).catch(() => toast.error("Your account request status could not be loaded.")); }, [getRequest]);
  async function prepareExport() { setBusy("export"); try { setPreparedExport(await getExport()); toast.success("Your data file is ready to download."); } catch { toast.error("Your data export could not be prepared."); } finally { setBusy(null); } }
  function downloadExport() { if (!preparedExport) return; const blob = new Blob([JSON.stringify(preparedExport, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "hurrycv-account-data.json"; document.body.appendChild(anchor); anchor.click(); anchor.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 30_000); }
  async function submitDeletionRequest() { setBusy("request"); try { const saved = await requestDeletion({ data: { confirmation } }); setRequest(saved); await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); await navigate({ to: "/auth", replace: true }); } catch (error) { toast.error(error instanceof Error ? error.message : "Your deletion request could not be submitted."); } finally { setBusy(null); } }
  async function cancelPendingRequest() { if (!request) return; setBusy("cancel"); try { setRequest(await cancelRequest({ data: { id: request.id } })); toast.success("Your deletion request has been cancelled."); } catch (error) { toast.error(error instanceof Error ? error.message : "Your deletion request could not be cancelled."); } finally { setBusy(null); } }

  const pending = request?.status === "pending";
  return <main className="min-h-screen bg-secondary"><WorkspaceHeader /><section className="mx-auto max-w-3xl px-5 py-10 sm:py-14"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Account</p><h1 className="mt-3 text-4xl font-extrabold">Your data and privacy.</h1><div className="mt-10 grid gap-6"><section className="rounded-md border border-border bg-card p-6 shadow-card"><div className="flex items-start gap-3"><Download className="mt-1 text-primary" size={21} /><div><h2 className="text-xl font-extrabold">Download your information</h2><p className="mt-2 leading-7 text-muted-foreground">Includes your profile, CVs, and saved AI suggestions.</p></div></div><div className="mt-6 flex flex-wrap gap-3"><Button onClick={() => void prepareExport()} disabled={busy === "export"}>{busy === "export" ? <LoaderCircle className="animate-spin" size={17} /> : <Download size={17} />}{busy === "export" ? "Preparing…" : "Prepare data export"}</Button>{preparedExport ? <Button variant="outline" onClick={downloadExport}>Download data</Button> : null}</div></section><section className="rounded-md border border-destructive/30 bg-card p-6 shadow-card"><div className="flex items-start gap-3"><ShieldAlert className="mt-1 text-destructive" size={21} /><div><h2 className="text-xl font-extrabold">Request account deletion</h2><p className="mt-2 leading-7 text-muted-foreground">This creates a deletion request and signs you out. You can cancel a pending request here before final removal is processed.</p></div></div>{pending ? <div className="mt-6 rounded-md border border-border bg-secondary p-4"><p className="font-bold">Deletion request pending</p><p className="mt-1 text-sm leading-6 text-muted-foreground">Submitted {new Date(request.confirmed_at).toLocaleString()}.</p><Button className="mt-4" variant="outline" onClick={() => void cancelPendingRequest()} disabled={busy === "cancel"}>{busy === "cancel" ? "Cancelling…" : "Cancel deletion request"}</Button></div> : <div className="mt-6"><Label htmlFor="delete-confirmation">Type {deletionConfirmation} to confirm</Label><Input id="delete-confirmation" className="mt-2" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="off" /><Button className="mt-4" variant="destructive" onClick={() => void submitDeletionRequest()} disabled={confirmation.trim() !== deletionConfirmation || busy === "request"}>{busy === "request" ? <LoaderCircle className="animate-spin" size={17} /> : <XCircle size={17} />}{busy === "request" ? "Submitting…" : "Request account deletion"}</Button></div>}</section></div></section></main>;
}