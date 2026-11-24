// Demo auth for the mobile app — stored in the browser only, no backend.
// TODO(backend): swap each function body for real auth calls.
export type Profile = { name: string; email: string; phone: string; bio: string; avatar: string; joined: string };
const KEY = "nj-app-profile";
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export function loadProfile(): Profile | null {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "null"); } catch { return null; }
}
export function saveProfile(p: Profile) { localStorage.setItem(KEY, JSON.stringify(p)); }

export async function appSignIn(email: string, password: string): Promise<{ ok: boolean; error?: string; profile?: Profile }> {
  if (!isEmail(email)) return { ok: false, error: "Enter a valid email address." };
  if (!password) return { ok: false, error: "Enter your password." };
  await wait(500);
  const existing = loadProfile();
  const profile = existing && existing.email === email ? existing
    : { name: email.split("@")[0] ?? "Member", email, phone: "", bio: "", avatar: "", joined: new Date().toDateString() };
  saveProfile(profile);
  return { ok: true, profile };
}
export async function appSignUp(name: string, email: string, password: string) {
  if (!name.trim()) return { ok: false as const, error: "Enter your full name." };
  if (!isEmail(email)) return { ok: false as const, error: "Enter a valid email address." };
  if (password.length < 6) return { ok: false as const, error: "Password must be at least 6 characters." };
  await wait(500);
  const profile: Profile = { name, email, phone: "", bio: "", avatar: "", joined: new Date().toDateString() };
  saveProfile(profile);
  return { ok: true as const, profile };
}
export function appSignOut() { localStorage.removeItem(KEY); }
