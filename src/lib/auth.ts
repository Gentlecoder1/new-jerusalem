// Authentication functions for the admin area.
//
// These are fully written and wired into the sign-in / sign-up forms,
// but they are NOT connected to a backend yet — they validate input and
// simulate a request so the whole flow can be designed and tested.
//
// When you're ready to go live, enable Lovable Cloud and replace each
// marked TODO with the real call (e.g. supabase.auth.signInWithPassword).
// Everything else — the forms, loading and error states — stays as is.

export interface SignUpInput {
  name: string;
  email: string;
  password: string;
  reason?: string;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export async function signIn(email: string, password: string): Promise<AuthResult> {
  if (!isEmail(email)) return { ok: false, error: "Enter a valid email address." };
  if (!password) return { ok: false, error: "Enter your password." };

  // TODO(backend): replace this block with the real sign-in, e.g.
  //   const { error } = await supabase.auth.signInWithPassword({ email, password });
  //   if (error) return { ok: false, error: error.message };
  await wait(600);

  return { ok: true };
}

export async function signUp(input: SignUpInput): Promise<AuthResult> {
  if (!input.name.trim()) return { ok: false, error: "Enter your full name." };
  if (!isEmail(input.email)) return { ok: false, error: "Enter a valid email address." };
  if (input.password.length < 6) return { ok: false, error: "Password must be at least 6 characters." };

  // TODO(backend): replace this block with the real sign-up, e.g.
  //   const { error } = await supabase.auth.signUp({
  //     email: input.email,
  //     password: input.password,
  //     options: {
  //       data: { name: input.name, reason: input.reason },
  //       emailRedirectTo: window.location.origin,
  //     },
  //   });
  //   if (error) return { ok: false, error: error.message };
  await wait(600);

  return { ok: true };
}

export async function signOut(): Promise<void> {
  // TODO(backend): await supabase.auth.signOut();
  await wait(200);
}
