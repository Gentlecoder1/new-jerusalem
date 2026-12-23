import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { getCurrentAdmin, signIn, signOut, signUp } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase";
import { worship as bg } from "@/content/photos";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin sign in — The New Jerusalem Deliverance Ministry" },
      { name: "description", content: "Sign in to manage the New Jerusalem website, or sign up to request admin access." },
      { property: "og:title", content: "Admin sign in — The New Jerusalem Deliverance Ministry" },
      { property: "og:description", content: "Sign in to manage the New Jerusalem website, or sign up to request admin access." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLogin,
});

const input = "mt-2 w-full rounded-md border border-cream/20 bg-cream/5 px-4 py-3 text-cream placeholder:text-cream/35 outline-none transition-colors focus:border-gold-soft";

function AdminLogin() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [sent, setSent] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    void getCurrentAdmin().then((current) => {
      if (cancelled) return;
      if (current.isAdmin) {
        navigate({ to: "/dashboard" });
      } else if (current.userId) {
        setNotice(
          current.error ??
            "You are signed in, but this account has not been approved as an admin yet.",
        );
      }
    });
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "");
    const password = String(data.get("password") ?? "");

    setBusy(true);
    setNotice(null);
    if (mode === "in") {
      const res = await signIn(email, password);
      if (!res.ok) {
        setBusy(false);
        return setError(res.error ?? "Sign in failed.");
      }
      const current = await getCurrentAdmin();
      setBusy(false);
      if (current.isAdmin) {
        navigate({ to: "/dashboard" });
      } else {
        setError(
          current.error ??
            "You are signed in, but this account has not been approved as an admin yet.",
        );
      }
    } else {
      const res = await signUp({
        name: String(data.get("name") ?? ""),
        email,
        password,
        reason: String(data.get("reason") ?? ""),
      });
      setBusy(false);
      if (!res.ok) return setError(res.error ?? "Could not create your account.");
      setSent(true);
    }
  };

  return (
    <div className="grain relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-5 py-16 text-cream">
      <img src={bg} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50" style={{ animation: "kenburns 12s ease-out forwards" }} />
      <div className="veil absolute inset-0" />
      <Link to="/" className="eyebrow absolute left-6 top-6 text-cream/70 hover:text-cream md:left-12">← Back to website</Link>

      <div className="rise relative grid w-full max-w-4xl overflow-hidden rounded-2xl border border-cream/15 bg-ink/70 shadow-lift backdrop-blur-xl md:grid-cols-2">
        <div className="hidden flex-col justify-between border-r border-cream/10 p-10 md:flex">
          <div>
            <p className="font-display text-3xl italic">New Jerusalem</p>
            <p className="eyebrow text-gold-soft">City of Truth</p>
          </div>
          <div>
            <p className="script text-4xl text-gold">Faithful stewards</p>
            <p className="mt-3 font-display text-2xl leading-snug">“Let all things be done decently and in order.”</p>
            <p className="eyebrow mt-3 text-cream/50">1 Corinthians 14:40</p>
          </div>
        </div>

        <div className="p-8 md:p-10">
          <div className="flex rounded-full border border-cream/15 p-1">
            {(["in", "up"] as const).map((m) => (
              <button key={m} type="button" onClick={() => { setMode(m); setSent(false); setError(null); }}
                className={`eyebrow flex-1 cursor-pointer rounded-full py-2.5 transition-colors ${mode === m ? "bg-cream text-ink" : "text-cream/70 hover:text-cream"}`}>
                {m === "in" ? "Sign in" : "Sign up"}
              </button>
            ))}
          </div>

          <h1 className="mt-8 font-display text-4xl">{mode === "in" ? "Welcome back" : "Create account"}</h1>
          <p className="mt-2 text-sm text-cream/60">
            {mode === "in" ? "Sign in to manage the website content." : "Sign up to request admin access — an existing admin will review it."}
          </p>

          {sent ? (
            <div className="mt-8 rounded-lg border border-gold-soft/40 bg-cream/5 p-6">
              <p className="font-display text-2xl italic text-gold-soft">Request sent</p>
              <p className="mt-2 text-sm text-cream/70">I love you… with the love of Christ. Confirm your email if Supabase asks you to, then wait for an existing admin to approve this account.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-8 space-y-5">
              {mode === "up" && (
                <label className="block text-sm text-cream/80">Full name<input required name="name" className={input} placeholder="Your name" /></label>
              )}
              <label className="block text-sm text-cream/80">Email<input required name="email" type="email" className={input} placeholder="you@example.com" /></label>
              <label className="block text-sm text-cream/80">
                Password
                <span className="relative mt-2 block">
                  <input required name="password" type={showPw ? "text" : "password"} minLength={6} className={`${input} mt-0 pr-12`} placeholder="••••••••" />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-cream/50 transition-colors hover:text-cream"
                  >
                    {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </span>
              </label>
              {mode === "up" && (
                <label className="block text-sm text-cream/80">Why do you need access?<textarea name="reason" rows={3} className={input} placeholder="e.g. I lead the media team" /></label>
              )}

              {!isSupabaseConfigured && (
                <p className="rounded-md border border-gold-soft/40 bg-gold-soft/10 px-4 py-3 text-sm text-gold-soft">
                  Supabase is not configured yet. Add the project URL and publishable key, then run the setup SQL.
                </p>
              )}
              {notice && (
                <div className="rounded-md border border-gold-soft/40 bg-gold-soft/10 px-4 py-3 text-sm text-gold-soft">
                  <p>{notice}</p>
                  <button
                    type="button"
                    onClick={() => void signOut().then(() => setNotice(null))}
                    className="mt-2 underline underline-offset-4"
                  >
                    Sign out
                  </button>
                </div>
              )}
              {error && <p className="rounded-md border border-gold-soft/40 bg-gold-soft/10 px-4 py-3 text-sm text-gold-soft">{error}</p>}

              <button type="submit" disabled={busy} className="eyebrow w-full cursor-pointer rounded-full bg-gold py-3.5 text-cream transition-colors hover:bg-clay disabled:cursor-wait disabled:opacity-60">
                {busy ? "One moment…" : mode === "in" ? "Sign in" : "Create account"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
