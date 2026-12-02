import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Bell, CalendarDays, Check,
  ChevronDown, CircleHelp, ClipboardList, Clock3, IndianRupee, LayoutDashboard,
  MessageCircle, MoreHorizontal, Plus, Search, Settings2, Users, Wallet,
} from "lucide-react";
import { formatINR } from "@/lib/utils";

const events = [
  { name: "Reddy Wedding", client: "Sravya & Karthik", date: "18 Jan 2027", days: "47 days", status: "Planning", amount: 1250000, progress: 72, initials: "RK", tone: "rose" },
  { name: "Mehta Wedding", client: "Aarav & Diya", date: "02 Feb 2027", days: "62 days", status: "Confirmed", amount: 860000, progress: 48, initials: "AD", tone: "violet" },
  { name: "Vertex Annual Summit", client: "Vertex Technologies", date: "14 Feb 2027", days: "74 days", status: "Enquiry", amount: 540000, progress: 18, initials: "VT", tone: "blue" },
];

const tasks = [
  { title: "Approve floral moodboard", event: "Reddy Wedding", due: "Today", priority: "High" },
  { title: "Confirm sound vendor advance", event: "Mehta Wedding", due: "Tomorrow", priority: "Medium" },
  { title: "Share revised quotation", event: "Vertex Annual Summit", due: "05 Dec", priority: "High" },
];

function Metric({ label, value, note, icon: Icon, trend }: { label: string; value: string; note: string; icon: typeof Wallet; trend?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted">{label}</span>
        <span className="rounded-xl bg-brand-soft p-2 text-brand"><Icon size={18} /></span>
      </div>
      <div className="mt-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-2xl font-semibold tracking-tight text-ink">{value}</p>
          <p className="mt-1 text-xs text-muted">{note}</p>
        </div>
        {trend && <span className="mb-1 flex items-center gap-1 text-xs font-semibold text-brand"><ArrowUpRight size={14} />{trend}</span>}
      </div>
    </div>
  );
}

function Status({ value }: { value: string }) {
  const styles: Record<string, string> = {
    Planning: "bg-amber-50 text-amber-700",
    Confirmed: "bg-emerald-50 text-emerald-700",
    Enquiry: "bg-slate-100 text-slate-600",
  };
  return <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles[value] ?? "bg-slate-100 text-slate-600"}`}>{value}</span>;
}

export default function Home() {
  return (
    <main className="min-h-screen lg:flex">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-white px-5 py-6 lg:flex">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white"><CalendarDays size={19} /></div>
          <div><p className="text-lg font-bold tracking-tight">EventOS</p><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-muted">Plan with clarity</p></div>
        </div>
        <div className="mt-10">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">Workspace</p>
          <nav className="mt-3 space-y-1">
            <a className="flex items-center gap-3 rounded-xl bg-brand-soft px-3 py-2.5 text-sm font-semibold text-brand" href="#"><LayoutDashboard size={17}/> Overview</a>
            <a className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-canvas" href="#"><CalendarDays size={17}/> Events <span className="ml-auto text-xs text-slate-400">8</span></a>
            <a className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-canvas" href="#"><Users size={17}/> Clients & vendors</a>
            <a className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-canvas" href="#"><Wallet size={17}/> Finance</a>
            <a className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-canvas" href="#"><ClipboardList size={17}/> Tasks & approvals <span className="ml-auto rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">3</span></a>
            <a className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-canvas" href="#"><MessageCircle size={17}/> Conversations</a>
          </nav>
        </div>
        <div className="mt-auto rounded-2xl bg-[#f1f6f3] p-4">
          <div className="flex items-center gap-2 text-sm font-semibold"><CircleHelp size={16} className="text-brand"/> Need a hand?</div>
          <p className="mt-2 text-xs leading-5 text-slate-500">Your event workspace, without the spreadsheet chaos.</p>
          <a href="mailto:hello@eventos.app" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand">Get support <ArrowRight size={13}/></a>
        </div>
        <button className="mt-5 flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-600 hover:bg-canvas"><Settings2 size={17}/> Settings</button>
      </aside>

      <section className="min-w-0 flex-1">
        <header className="flex h-[76px] items-center justify-between border-b border-line bg-white px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white lg:hidden"><CalendarDays size={18}/></div>
            <div><p className="text-sm font-semibold">Good morning, Planner</p><p className="text-xs text-muted">Here’s what’s happening in your workspace.</p></div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <button aria-label="Search" className="rounded-xl p-2 text-slate-500 hover:bg-canvas"><Search size={18}/></button>
            <button aria-label="Notifications" className="relative rounded-xl p-2 text-slate-500 hover:bg-canvas"><Bell size={18}/><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500"/></button>
            <div className="hidden h-8 w-px bg-line sm:block"/>
            <button className="flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-2"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#dcebe3] text-xs font-bold text-brand">AP</span><span className="hidden text-xs font-semibold sm:block">Aarav Planner</span><ChevronDown size={14} className="text-muted"/></button>
          </div>
        </header>

        <div className="mx-auto max-w-[1440px] px-5 py-7 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><p className="text-xs font-semibold uppercase tracking-[.15em] text-brand">Wednesday, 2 December 2026</p><h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Your events, under control.</h1><p className="mt-1 text-sm text-muted">A clear view of your business at a glance.</p></div>
            <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#125843]"><Plus size={17}/> Create event</button>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric label="Active events" value="08" note="Across 3 event stages" icon={CalendarDays} trend="+2 this month"/>
            <Metric label="Pending collections" value={formatINR(485000)} note="Across 5 client invoices" icon={IndianRupee}/>
            <Metric label="Tasks due" value="12" note="3 need attention today" icon={ClipboardList}/>
            <Metric label="Vendor commitments" value={formatINR(920000)} note="For upcoming events" icon={Users}/>
          </div>

          <div className="mt-7 grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,.85fr)]">
            <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
              <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
                <div><h2 className="font-semibold">Your events</h2><p className="mt-1 text-xs text-muted">Keep every moving part in view.</p></div>
                <button className="text-xs font-semibold text-brand">View all <ArrowRight size={13} className="ml-1 inline"/></button>
              </div>
              <div className="divide-y divide-line">
                {events.map((event) => (
                  <div key={event.name} className="px-5 py-5 sm:px-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${event.tone === "rose" ? "bg-rose-50 text-rose-700" : event.tone === "violet" ? "bg-violet-50 text-violet-700" : "bg-sky-50 text-sky-700"}`}>{event.initials}</div>
                        <div className="min-w-0"><p className="truncate text-sm font-semibold">{event.name}</p><p className="mt-1 text-xs text-muted">{event.client}</p></div>
                      </div>
                      <Status value={event.status}/>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                      <div><p className="text-muted">Event date</p><p className="mt-1 font-semibold text-slate-700">{event.date}</p></div>
                      <div><p className="text-muted">Estimated value</p><p className="mt-1 font-semibold text-slate-700">{formatINR(event.amount)}</p></div>
                      <div className="col-span-2 sm:col-span-1"><p className="text-muted">Starts in</p><p className="mt-1 font-semibold text-slate-700">{event.days}</p></div>
                    </div>
                    <div className="mt-4 flex items-center gap-3"><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand" style={{ width: `${event.progress}%` }}/></div><span className="text-[11px] font-semibold text-muted">{event.progress}%</span></div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-white shadow-soft">
              <div className="flex items-center justify-between border-b border-line px-5 py-4"><div><h2 className="font-semibold">Priority tasks</h2><p className="mt-1 text-xs text-muted">What needs your attention next.</p></div><button aria-label="More task options" className="rounded-lg p-1.5 text-muted hover:bg-canvas"><MoreHorizontal size={18}/></button></div>
              <div className="p-5">
                <div className="mb-4 flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-800"><Clock3 size={15}/><span><strong>3 tasks</strong> need attention soon</span></div>
                <div className="space-y-5">
                  {tasks.map((task) => <div key={task.title} className="flex gap-3"><button aria-label={`Mark ${task.title} complete`} className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-slate-300 text-transparent hover:border-brand hover:text-brand"><Check size={13}/></button><div className="min-w-0 flex-1"><p className="text-sm font-medium">{task.title}</p><p className="mt-1 text-xs text-muted">{task.event}</p><div className="mt-2 flex items-center gap-2"><span className={`rounded-md px-2 py-1 text-[10px] font-semibold ${task.priority === "High" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"}`}>{task.priority}</span><span className="text-[10px] text-muted">Due {task.due}</span></div></div></div>)}
                </div>
                <button className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-line py-2.5 text-xs font-semibold text-slate-600 hover:bg-canvas">Open task manager <ArrowRight size={14}/></button>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft"><div className="rounded-xl bg-emerald-50 p-3 text-emerald-700"><MessageCircle size={20}/></div><div className="min-w-0 flex-1"><p className="text-sm font-semibold">WhatsApp stays in the loop</p><p className="mt-1 text-xs text-muted">Keep client conversations connected to event work.</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">Setup later</span></div>
            <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft"><div className="rounded-xl bg-blue-50 p-3 text-blue-700"><IndianRupee size={20}/></div><div className="min-w-0 flex-1"><p className="text-sm font-semibold">Track every rupee</p><p className="mt-1 text-xs text-muted">Record advances, instalments, and vendor commitments.</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">Setup later</span></div>
          </div>
          <p className="mt-8 text-center text-[11px] text-slate-400">EventOS preview · Sample workspace data · Not connected to live payments or WhatsApp</p>
        </div>
      </section>
    </main>
  );
}