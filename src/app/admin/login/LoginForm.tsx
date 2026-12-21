"use client";

import { useActionState } from "react";
import { buttonClasses, Shimmer } from "@/components/ui/Button";
import { signIn, type LoginState } from "../auth-actions";

export function LoginForm({ initialError }: { initialError?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(
    signIn,
    initialError ? { error: initialError } : undefined,
  );

  const field =
    "w-full border-0 border-b border-gunmetal bg-transparent px-0 py-3 font-serif text-xl text-moonlight placeholder:text-smoke transition-colors duration-700 focus:border-silver focus:outline-none";

  return (
    <form action={action} className="flex flex-col gap-8" noValidate>
      <div>
        <label htmlFor="email" className="label text-smoke">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="username" required className={field} />
      </div>
      <div>
        <label htmlFor="password" className="label text-smoke">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={field}
        />
      </div>
      <p role="alert" aria-live="assertive" className="min-h-6 font-serif text-base italic text-[#d8b0b0]">
        {state?.error ?? ""}
      </p>
      <button type="submit" disabled={pending} className={buttonClasses("solid-silver", "lg", "w-full")}>
        <Shimmer variant="solid-silver" />
        <span className="relative z-[1]">{pending ? "Opening the studio" : "Enter the studio"}</span>
      </button>
    </form>
  );
}
