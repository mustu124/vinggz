import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { StaticWing } from "@/components/ui/Wing";
import { Wordmark } from "@/components/ui/Wordmark";
import { getAdmin } from "@/lib/auth";
import { hasSupabase } from "@/lib/env";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  if (hasSupabase) {
    const admin = await getAdmin();
    if (admin.isAdmin) redirect("/admin");
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-16">
      <StaticWing
        openness={0.9}
        className="pointer-events-none absolute -bottom-40 -left-40 w-[900px] max-w-none opacity-[0.08]"
      />
      <div className="relative w-full max-w-md border border-gunmetal bg-graphite/80 p-8 shadow-[0_0_120px_-40px_rgba(201,204,211,0.25)] backdrop-blur sm:p-12">
        <div className="mb-10 flex flex-col items-center gap-3 text-center">
          <Wordmark className="w-40 text-moonlight" />
          <p className="label text-smoke">The studio</p>
        </div>
        {hasSupabase ? (
          <LoginForm initialError={error === "not-authorised" ? "Not authorised." : undefined} />
        ) : (
          <p className="text-center font-serif text-lg italic text-smoke">
            Supabase is not configured. Add the variables from .env.example.
          </p>
        )}
      </div>
    </main>
  );
}
