import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import bg from "@/assets/worship.jpg";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin sign in — The New Jerusalem Deliverance Ministry" },
      { name: "description", content: "Sign in to manage the New Jerusalem website, or request to become an admin." },
      { property: "og:title", content: "Admin sign in — The New Jerusalem Deliverance Ministry" },
      { property: "og:description", content: "Sign in to manage the New Jerusalem website, or request to become an admin." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLogin,
});

const input = "mt-2 w-full rounded-md border border-cream/20 bg-cream/5 px-4 py-3 text-cream placeholder:text-cream/35 outline-none transition-colors focus:border-gold-soft";

function AdminLogin() {
  const [mode, setMode] = useState<"in" | "join">("in");
  const [sent, setSent] = useState(false);
  const navigate = useNavigate();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (mode === "in") navigate({ to: "/dashboard" });
    else setSent(true);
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
            {(["in", "join"] as const).map((m) => (
              <button key={m} type="button" onClick={() => { setMode(m); setSent(false); }}
                className={`eyebrow flex-1 rounded-full py-2.5 transition-colors ${mode === m ? "bg-cream text-ink" : "text-cream/70 hover:text-cream"}`}>
                {m === "in" ? "Sign in" : "Become an admin"}
              </button>
            ))}
          </div>

          <h1 className="mt-8 font-display text-4xl">{mode === "in" ? "Welcome back" : "Request access"}</h1>
          <p className="mt-2 text-sm text-cream/60">
            {mode === "in" ? "Sign in to manage the website content." : "An existing admin will review your request."}
          </p>

          {sent ? (
            <div className="mt-8 rounded-lg border border-gold-soft/40 bg-cream/5 p-6">
              <p className="font-display text-2xl italic text-gold-soft">Request sent</p>
              <p className="mt-2 text-sm text-cream/70">I love you… with the love of Christ. You'll hear back once an admin accepts your request.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-8 space-y-5">
              {mode === "join" && (
                <label className="block text-sm text-cream/80">Full name<input required className={input} placeholder="Your name" /></label>
              )}
              <label className="block text-sm text-cream/80">Email<input required type="email" className={input} placeholder="you@example.com" /></label>
              <label className="block text-sm text-cream/80">Password<input required type="password" minLength={6} className={input} placeholder="••••••••" /></label>
              {mode === "join" && (
                <label className="block text-sm text-cream/80">Why do you need access?<textarea rows={3} className={input} placeholder="e.g. I lead the media team" /></label>
              )}
              <button type="submit" className="eyebrow w-full rounded-full bg-gold py-3.5 text-cream transition-colors hover:bg-clay">
                {mode === "in" ? "Sign in" : "Send request"}
              </button>
            </form>
          )}
          <p className="mt-6 text-xs text-cream/40">Design preview — sign in isn't connected yet.</p>
        </div>
      </div>
    </div>
  );
}
