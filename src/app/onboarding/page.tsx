import { redirect } from "next/navigation";
import { createOrganization } from "./actions";
import { createClient } from "@/lib/supabase/server";

export default async function OnboardingPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: membership } = await supabase.from("memberships").select("organization_id").limit(1).maybeSingle();
  if (membership) redirect("/");

  const params = await searchParams;
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-5 py-12">
      <section className="w-full max-w-lg rounded-3xl border border-line bg-white p-8 shadow-soft">
        <p className="text-sm font-bold text-brand">EventOS setup · Step 1 of 1</p>
        <h1 className="mt-3 text-2xl font-semibold">Set up your workspace</h1>
        <p className="mt-2 text-sm leading-6 text-muted">Create the workspace your team will use to manage clients, events, vendors and finances.</p>
        {params.error && <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{params.error}</p>}
        <form action={createOrganization} className="mt-7 space-y-4">
          <label className="block text-sm font-medium">Business or planner name<input name="name" required minLength={2} maxLength={120} className="mt-2 w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-brand" placeholder="e.g. Aster Events"/></label>
          <label className="block text-sm font-medium">Workspace URL name<input name="slug" minLength={3} maxLength={60} pattern="[A-Za-z0-9-]+" className="mt-2 w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-brand" placeholder="aster-events"/></label>
          <p className="text-xs text-muted">Use 3–60 letters, numbers or hyphens. This will identify your workspace.</p>
          <button className="w-full rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-[#125843]">Create workspace</button>
        </form>
      </section>
    </main>
  );
}
