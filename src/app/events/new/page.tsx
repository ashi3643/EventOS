import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { createEvent } from "@/app/events/actions";

export default async function NewEventPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: membership } = await supabase.from("memberships").select("organization_id").eq("user_id", user.id).limit(1).maybeSingle();
  if (!membership) redirect("/onboarding");
  const params = await searchParams;

  return (
    <main className="min-h-screen bg-canvas px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-2xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-brand"><ArrowLeft size={16}/> Back to workspace</Link>
        <section className="mt-6 rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8">
          <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand"><CalendarDays size={21}/></span><div><p className="text-xs font-bold uppercase tracking-[.15em] text-brand">Event setup</p><h1 className="mt-1 text-2xl font-semibold">Create an event</h1></div></div>
          <p className="mt-3 text-sm leading-6 text-muted">Add the essentials now. You can expand the plan with functions, clients, vendors and tasks later.</p>
          {params.error && <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{params.error}</p>}
          <form action={createEvent} className="mt-7 space-y-5">
            <label className="block text-sm font-medium">Event name <span className="text-rose-600">*</span><input name="name" required minLength={2} maxLength={160} autoFocus className="mt-2 w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-brand" placeholder="e.g. Sharma Wedding"/></label>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-medium">Status<select name="status" defaultValue="enquiry" className="mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 outline-none focus:border-brand"><option value="enquiry">Enquiry</option><option value="planning">Planning</option><option value="confirmed">Confirmed</option><option value="in_progress">In progress</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></label>
              <label className="block text-sm font-medium">Expected guests<input name="guest_count" type="number" min="0" step="1" className="mt-2 w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-brand" placeholder="e.g. 350"/></label>
              <label className="block text-sm font-medium">Start date<input name="start_date" type="date" className="mt-2 w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-brand"/></label>
              <label className="block text-sm font-medium">End date<input name="end_date" type="date" className="mt-2 w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-brand"/></label>
            </div>
            <label className="block text-sm font-medium">Venue<input name="venue" maxLength={240} className="mt-2 w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-brand" placeholder="Venue or city"/></label>
            <label className="block text-sm font-medium">Estimated event value <span className="text-xs font-normal text-muted">(INR)</span><input name="estimated_value" type="number" min="0" step="0.01" defaultValue="0" className="mt-2 w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-brand" placeholder="0.00"/></label>
            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end"><Link href="/" className="rounded-xl border border-line px-5 py-3 text-center text-sm font-semibold text-slate-600 hover:bg-canvas">Cancel</Link><button className="rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-[#125843]">Save event</button></div>
          </form>
        </section>
      </div>
    </main>
  );
}
