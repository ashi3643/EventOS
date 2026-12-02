import Link from "next/link";
import { signUp } from "@/app/auth/actions";

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border border-line bg-white p-8 shadow-soft">
        <Link href="/" className="text-xl font-bold tracking-tight text-brand">EventOS</Link>
        <p className="mt-8 text-xs font-bold uppercase tracking-[.16em] text-brand">Get started</p>
        <h1 className="mt-2 text-2xl font-semibold">Create your account</h1>
        <p className="mt-2 text-sm text-muted">Start bringing your event operations together.</p>
        {params.error && <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{params.error}</p>}
        <form action={signUp} className="mt-7 space-y-4">
          <label className="block text-sm font-medium">Your name<input name="full_name" type="text" autoComplete="name" className="mt-2 w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-brand" placeholder="Full name"/></label>
          <label className="block text-sm font-medium">Work email<input name="email" type="email" required autoComplete="email" className="mt-2 w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-brand" placeholder="you@company.com"/></label>
          <label className="block text-sm font-medium">Password<input name="password" type="password" required minLength={8} autoComplete="new-password" className="mt-2 w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-brand" placeholder="At least 8 characters"/></label>
          <button className="w-full rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-[#125843]">Create account</button>
        </form>
        <p className="mt-6 text-center text-sm text-muted">Already registered? <Link className="font-semibold text-brand" href="/login">Sign in</Link></p>
      </section>
    </main>
  );
}
