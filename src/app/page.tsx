import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, Plus, Users, Wallet, ClipboardList, LogOut, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";
import { formatINR } from "@/lib/utils";

type EventRow = { id: string; name: string; status: string; start_date: string | null; venue: string | null; estimated_value: number };
const statusStyles: Record<string, string> = { enquiry: "bg-slate-100 text-slate-600", planning: "bg-amber-50 text-amber-700", confirmed: "bg-emerald-50 text-emerald-700", in_progress: "bg-blue-50 text-blue-700", completed: "bg-slate-100 text-slate-600", cancelled: "bg-rose-50 text-rose-700" };

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: membership } = await supabase.from("memberships").select("organization_id, role").eq("user_id", user.id).limit(1).maybeSingle();
  if (!membership) redirect("/onboarding");
  const organizationId = membership.organization_id;
  const [{ data: events }, { count: clientCount }, { data: organization }, { count: activeCount }] = await Promise.all([
    supabase.from("events").select("id,name,status,start_date,venue,estimated_value").eq("organization_id", organizationId).order("start_date", { ascending: true }).limit(8),
    supabase.from("clients").select("id", { count: "exact", head: true }).eq("organization_id", organizationId),
    supabase.from("organizations").select("name").eq("id", organizationId).single(),
    supabase.from("events").select("id", { count: "exact", head: true }).eq("organization_id", organizationId).not("status", "in", "(completed,cancelled)"),
  ]);
  const eventRows = (events ?? []) as EventRow[];
  const totalValue = eventRows.reduce((sum, event) => sum + Number(event.estimated_value || 0), 0);
  const displayName = String(user.user_metadata?.full_name ?? user.email?.split("@")[0] ?? "Planner");
  return (
    <main className="min-h-screen bg-canvas">
      <header className="border-b border-line bg-white"><div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white"><CalendarDays size={19}/></span><span className="text-lg font-bold tracking-tight">EventOS</span></Link>
        <div className="flex items-center gap-4"><div className="hidden text-right sm:block"><p className="text-sm font-semibold">{displayName}</p><p className="text-xs text-muted">{organization?.name ?? "Workspace"}</p></div><form action={signOut}><button className="flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-canvas"><LogOut size={15}/> Sign out</button></form></div>
      </div></header>
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[.15em] text-brand">Workspace overview</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Your events, under control.</h1><p className="mt-2 text-sm text-muted">A live view of {organization?.name ?? "your workspace"}.</p></div><Link href="/events/new" className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-[#125843]"><Plus size={17}/> Create event</Link></div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Metric title="Active events" value={String(activeCount ?? 0)} note="Currently in your workspace" icon={<CalendarDays size={18}/>}/>
          <Metric title="Clients" value={String(clientCount ?? 0)} note="Saved client records" icon={<Users size={18}/>}/>
          <Metric title="Event value" value={formatINR(totalValue)} note="Estimated value of listed events" icon={<Wallet size={18}/>}/>
        </div>
        <section className="mt-8 overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
          <div className="flex items-center justify-between border-b border-line px-5 py-5 sm:px-6"><div><h2 className="font-semibold">Events</h2><p className="mt-1 text-xs text-muted">Your organization&apos;s event records.</p></div><Link href="/events/new" className="text-xs font-semibold text-brand">New event <ArrowRight className="ml-1 inline" size={14}/></Link></div>
          {eventRows.length === 0 ? <div className="px-6 py-16 text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand"><ClipboardList size={22}/></span><h3 className="mt-4 font-semibold">Your first event starts here</h3><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">Create an event to start tracking dates, venues, clients and estimated value in one place.</p><Link href="/events/new" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white">Create your first event <Plus size={16}/></Link></div> :
          <div className="divide-y divide-line">{eventRows.map((event) => <div key={event.id} className="flex flex-col justify-between gap-3 px-5 py-5 sm:flex-row sm:items-center sm:px-6"><div><p className="font-semibold">{event.name}</p><p className="mt-1 text-xs text-muted">{event.start_date ? new Date(event.start_date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Date not set"}{event.venue ? " · " + event.venue : ""}</p></div><div className="flex items-center gap-4"><span className={`rounded-full px-3 py-1 text-[11px] font-semibold ${statusStyles[event.status] ?? statusStyles.enquiry}`}>{event.status.replace("_", " ")}</span><span className="min-w-24 text-right text-sm font-semibold">{formatINR(Number(event.estimated_value || 0))}</span></div></div>)}</div>}
        </section><p className="mt-8 text-center text-xs text-muted">EventOS · Workspace data is protected by organization membership and database row-level security.</p>
      </div>
    </main>
  );
}
function Metric({ title, value, note, icon }: { title: string; value: string; note: string; icon: React.ReactNode }) {
  return <div className="rounded-2xl border border-line bg-white p-5 shadow-soft"><div className="flex items-center justify-between"><p className="text-sm font-medium text-muted">{title}</p><span className="rounded-xl bg-brand-soft p-2 text-brand">{icon}</span></div><p className="mt-4 text-2xl font-semibold tracking-tight">{value}</p><p className="mt-1 text-xs text-muted">{note}</p></div>;
}
