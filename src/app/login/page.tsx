import Link from "next/link";
import { signIn } from "@/app/auth/actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const params = await searchParams;
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border border-line bg-white p-8 shadow-soft">
        <Link href="/" className="text-xl font-bold tracking-tight text-brand">EventOS</Link>
        <p className="mt-8 text-xs font-bold uppercase tracking-[.16em] text-brand">Welcome back</p>
        <h1 className="mt-2 text-2xl font-semibold">Sign in to your workspace</h1>
        <p className="mt-2 text-sm text-muted">Manage your events, clients and team in one place.</p>
        {params.error && <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{params.error}</p>}
        {params.message && <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{params.message}</p>}
        <form action={signIn} className="mt-7 space-y-4">
          <label className="block text-sm font-medium">Email<input name="email" type="email" required autoComplete="email" className="mt-2 w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-brand" placeholder="you@company.com"/></label>
          <label className="block text-sm font-medium">Password<input name="password" type="password" required autoComplete="current-password" className="mt-2 w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-brand" placeholder="Your password"/></label>
          <button className="w-full rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-[#125843]">Sign in</button>
        </form>
        <p className="mt-6 text-center text-sm text-muted">New to EventOS? <Link className="font-semibold text-brand" href="/signup">Create an account</Link></p>
      </section>
    </main>
  );
}
