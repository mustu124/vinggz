import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Verifies the current session belongs to a user listed in public.admins.
 * The admins table is not readable through the API; is_admin() is a
 * security-definer function that checks it for the signed-in user.
 */
export async function getAdmin() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return { supabase, userId: null, isAdmin: false, email: null as string | null };
  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  return {
    supabase,
    userId,
    isAdmin: !error && isAdmin === true,
    email: (claims?.claims?.email as string | undefined) ?? null,
  };
}

/** For admin pages and layouts: redirect anyone who is not an admin. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin.userId) redirect("/admin/login");
  if (!admin.isAdmin) {
    await admin.supabase.auth.signOut();
    redirect("/admin/login?error=not-authorised");
  }
  return admin as typeof admin & { userId: string };
}

export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; error: string };

/** For server actions: returns an error result instead of redirecting. */
export async function assertAdmin() {
  const admin = await getAdmin();
  if (!admin.userId || !admin.isAdmin) return null;
  return admin;
}

export const NOT_AUTHORISED: ActionResult<never> = {
  ok: false,
  error: "Your session has ended or you are not authorised. Please sign in again.",
};
