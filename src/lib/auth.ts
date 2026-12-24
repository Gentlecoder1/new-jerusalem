import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

export interface SignUpInput {
  name: string;
  email: string;
  password: string;
  reason?: string;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
  needsEmailConfirmation?: boolean;
}

export interface CurrentAdmin {
  userId: string | null;
  email: string | null;
  isAdmin: boolean;
  error?: string;
}

const setupError =
  "Supabase is not configured yet. Add the project URL and publishable key, run supabase/setup.sql, then restart the site.";

export async function signIn(email: string, password: string): Promise<AuthResult> {
  const supabase = await getSupabaseClient();
  if (!supabase) return { ok: false, error: setupError };

  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  return error ? { ok: false, error: error.message } : { ok: true };
}

export async function signUp(input: SignUpInput): Promise<AuthResult> {
  const supabase = await getSupabaseClient();
  if (!supabase) return { ok: false, error: setupError };

  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      data: {
        full_name: input.name.trim(),
        admin_reason: input.reason?.trim() ?? "",
      },
      ...(typeof window !== "undefined"
        ? { emailRedirectTo: `${window.location.origin}/admin` }
        : {}),
    },
  });
  if (error) return { ok: false, error: error.message };

  return { ok: true, needsEmailConfirmation: !data.session };
}

export async function signOut(): Promise<void> {
  const supabase = await getSupabaseClient();
  if (supabase) await supabase.auth.signOut();
}

export async function getCurrentAdmin(): Promise<CurrentAdmin> {
  if (!isSupabaseConfigured) {
    return { userId: null, email: null, isAdmin: false, error: setupError };
  }

  const supabase = await getSupabaseClient();
  if (!supabase) return { userId: null, email: null, isAdmin: false, error: setupError };

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    return { userId: null, email: null, isAdmin: false };
  }

  const { data, error } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    return {
      userId: user.id,
      email: user.email ?? null,
      isAdmin: false,
      error: `Could not check admin access (${error.code || "no code"}: ${error.message}). Make sure supabase/setup.sql has been run in this Supabase project.`,
    };
  }

  return { userId: user.id, email: user.email ?? null, isAdmin: Boolean(data) };
}
