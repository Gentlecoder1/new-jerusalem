import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Home, PlayCircle, BookOpen, Radio, HandHeart, User, Eye, EyeOff, ChevronLeft, Bell, LogOut, Copy, Check } from "lucide-react";
import type { Sermon } from "@/content/sermons";
import { asList, asRecord, sermonsFromContent, useSiteContent, withoutEmDashes } from "@/content/site-content";
import { REASONS } from "@/content/ministry";
import { submitMinistryRequest } from "@/lib/requests";
import { useChurchLocation } from "@/content/location";
import { appSignIn, appSignOut, appSignUp, loadProfile, saveProfile, type Profile } from "./auth";
import { liveEmbed, nextService } from "./config";
import { hero1 as hero1 } from "@/content/photos";
import { worship as worship } from "@/content/photos";
import { study as study } from "@/content/photos";
import { fellowship as fellowship } from "@/content/photos";
import { BibleReader } from "./BibleReader";

type Tab = "home" | "sermons" | "bible" | "live" | "give" | "profile";

export function MobileApp() {
  const { content } = useSiteContent();
  const copy = asRecord(content["mobile-copy"]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("home");
  const [open, setOpen] = useState<Sermon | null>(null);
  useEffect(() => { setProfile(loadProfile()); setReady(true); }, []);

  let screen: ReactNode;
  if (!ready) screen = <div className="h-full bg-ink" />;
  else if (!profile) screen = <AuthScreen onDone={setProfile} />;
  else if (open) screen = <SermonPlayer s={open} back={() => setOpen(null)} />;
  else screen = (
    <>
      <div className="flex-1 overflow-y-auto pb-28">
        {tab === "home" && <HomeScreen p={profile} go={setTab} openS={setOpen} />}
        {tab === "sermons" && <SermonsScreen openS={setOpen} />}
        {tab === "bible" && <BibleReader />}
        {tab === "live" && <LiveScreen />}
        {tab === "give" && <GiveScreen />}
        {tab === "profile" && <ProfileScreen p={profile} update={(p) => { saveProfile(p); setProfile(p); }} out={() => { appSignOut(); setProfile(null); setTab("home"); }} />}
      </div>
      <TabBar tab={tab} set={setTab} />
    </>
  );

  return (
    <div className="min-h-svh bg-[radial-gradient(circle_at_30%_20%,var(--clay),var(--ink)_60%)] md:flex md:items-center md:justify-center md:py-10">
      <div className="hidden md:block md:mr-16 md:max-w-xs text-cream">
        <p className="eyebrow text-gold-soft">{copy["previewEyebrow"]}</p>
        <h1 className="mt-4 text-4xl">{copy["previewHeading"]}</h1>
        <p className="mt-4 text-sm text-cream/70">{copy["previewText"]}</p>
      </div>
      <div className="relative mx-auto flex h-svh w-full flex-col overflow-hidden bg-background md:h-[820px] md:w-[390px] md:rounded-[48px] md:border-[10px] md:border-ink md:shadow-lift">
        {screen}
      </div>
    </div>
  );
}

function TabBar({ tab, set }: { tab: Tab; set: (t: Tab) => void }) {
  const items: [Tab, string, typeof Home][] = [["home", "Home", Home], ["sermons", "Sermons", PlayCircle], ["bible", "Bible", BookOpen], ["live", "Live", Radio], ["give", "Give", HandHeart], ["profile", "Me", User]];
  return (
    <nav className="absolute inset-x-2 bottom-3 flex justify-around rounded-full bg-ink/95 px-1.5 py-2 text-cream shadow-lift backdrop-blur">
      {items.map(([k, label, Icon]) => {
        const on = tab === k;
        return (
          <button key={k} onClick={() => set(k)} className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-full px-0.5 py-1.5 text-[9px] transition ${on ? "bg-gold text-cream" : "text-cream/60"}`}>
            <Icon className="h-5 w-5 shrink-0" strokeWidth={1.6} /><span className="whitespace-nowrap leading-none">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}

function Header({ title, sub }: { title: string; sub?: string | undefined }) {
  return <div className="px-6 pt-12 pb-4"><p className="eyebrow text-gold">{sub}</p><h2 className="mt-2 text-3xl text-ink">{title}</h2></div>;
}

/* ---------- Auth ---------- */
function AuthScreen({ onDone }: { onDone: (p: Profile) => void }) {
  const { content } = useSiteContent();
  const copy = asRecord(content["mobile-copy"]);
  const [mode, setMode] = useState<"in" | "up">("in");
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [pw, setPw] = useState("");
  const [show, setShow] = useState(false); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    const r = mode === "in" ? await appSignIn(email, pw) : await appSignUp(name, email, pw);
    setBusy(false);
    if (r.ok && r.profile) onDone(r.profile); else setErr(r.error ?? "Something went wrong.");
  }
  const input = "w-full rounded-2xl border border-cream/20 bg-cream/10 px-4 py-3.5 text-sm text-cream placeholder:text-cream/50 outline-none focus:border-gold";
  return (
    <div className="relative flex h-full flex-col justify-end overflow-y-auto">
      <img src={hero1} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 veil" />
      <div className="relative px-6 pb-10 text-cream">
        <p className="script text-4xl text-gold-soft">{copy["authTitle"]}</p>
        <h1 className="mt-1 text-3xl leading-tight">{mode === "in" ? "Welcome home." : "Join the family."}</h1>
        <p className="mt-2 text-sm text-cream/70">{copy["authText"]}</p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          {mode === "up" && <input className={input} placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />}
          <input className={input} placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <div className="relative">
            <input className={input} placeholder="Password" type={show ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} />
            <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)} className="absolute right-4 top-1/2 -translate-y-1/2 text-cream/70">
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {err && <p className="text-xs text-gold-soft">{err}</p>}
          <button disabled={busy} className="w-full rounded-2xl bg-gold py-3.5 text-sm font-medium text-cream disabled:opacity-60">{busy ? "Please wait…" : mode === "in" ? "Sign in" : "Create account"}</button>
        </form>
        <button onClick={() => { setMode(mode === "in" ? "up" : "in"); setErr(""); }} className="mt-5 w-full text-center text-sm text-cream/80">
          {mode === "in" ? "New here? Sign up" : "Already a member? Sign in"}
        </button>
      </div>
    </div>
  );
}

/* ---------- Home ---------- */
function useCountdown(at: Date) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const d = Math.max(0, at.getTime() - now);
  return [Math.floor(d / 864e5), Math.floor(d / 36e5) % 24, Math.floor(d / 6e4) % 60, Math.floor(d / 1e3) % 60];
}
function HomeScreen({ p, go, openS }: { p: Profile; go: (t: Tab) => void; openS: (s: Sermon) => void }) {
  const { content } = useSiteContent();
  const copy = asRecord(content["mobile-copy"]);
  const daily = asRecord(content["mobile-daily"]);
  const gatherings = asList(content["home-gatherings"]);
  const latest = sermonsFromContent(content["sermons-list"])[0];
  const next = useMemo(() => nextService(gatherings), [gatherings]);
  const [d, h, m, s] = useCountdown(next.at);
  return (
    <div>
      <div className="flex items-center justify-between px-6 pt-12">
        <div><p className="text-xs text-muted-foreground">Good day,</p><p className="text-xl font-display text-ink">{p.name.split(" ")[0]}</p></div>
        <button aria-label="Notifications" className="grid h-10 w-10 place-items-center rounded-full bg-secondary text-ink"><Bell className="h-4 w-4" /></button>
      </div>
      <button onClick={() => go("live")} className="relative mx-6 mt-6 block h-52 w-[calc(100%-3rem)] overflow-hidden rounded-[28px] text-left text-cream">
        <img src={worship} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
        <div className="absolute inset-x-5 bottom-5">
          <p className="eyebrow text-gold-soft">{copy["nextService"]}</p>
          <p className="mt-1 text-lg font-display">{next.name}</p>
          <div className="mt-3 flex gap-2">
            {[[d, "d"], [h, "h"], [m, "m"], [s, "s"]].map(([v, l]) => (
              <span key={l} className="rounded-xl bg-cream/15 px-2.5 py-1.5 text-sm backdrop-blur">{String(v).padStart(2, "0")}<span className="text-cream/60">{l}</span></span>
            ))}
          </div>
        </div>
      </button>
      <div className="mx-6 mt-6 rounded-[28px] bg-ink p-6 text-cream">
        <p className="eyebrow text-gold-soft">{copy["dailyBread"]}</p>
        <p className="mt-3 font-display text-xl leading-snug">"{daily["quote"]}"</p>
        <p className="mt-2 text-xs text-cream/60">{daily["reference"]}</p>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 px-6">
        <Quick img={study} label="Prayer request" onClick={() => go("profile")} />
        <Quick img={fellowship} label="Give an offering" onClick={() => go("give")} />
      </div>
      <p className="mt-8 px-6 eyebrow text-muted-foreground">{copy["latestMessage"]}</p>
      <button onClick={() => latest && openS(latest)} className="mx-6 mt-3 flex w-[calc(100%-3rem)] items-center gap-4 rounded-3xl bg-card p-3 text-left shadow-sm">
        <img src={latest?.img} alt="" className="h-20 w-20 rounded-2xl object-cover" />
        <div><p className="font-display text-lg text-ink">{latest?.t}</p><p className="text-xs text-muted-foreground">{latest?.sp} · {latest?.len}</p></div>
      </button>
    </div>
  );
}
function Quick({ img, label, onClick }: { img: string; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="relative h-32 overflow-hidden rounded-3xl text-left text-cream">
      <img src={img} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-ink/55" />
      <span className="absolute bottom-3 left-3 text-sm">{label}</span>
    </button>
  );
}

/* ---------- Sermons ---------- */
function SermonsScreen({ openS }: { openS: (s: Sermon) => void }) {
  const { content } = useSiteContent();
  const copy = asRecord(content["mobile-copy"]);
  const sermons = sermonsFromContent(content["sermons-list"]);
  const series = ["All", ...new Set(sermons.map((s) => s.s))];
  const [f, setF] = useState("All");
  const list = sermons.filter((s) => f === "All" || s.s === f);
  return (
    <div>
      <Header title={copy["sermonsTitle"] ?? "Sermons"} sub={copy["sermonsSub"]} />
      <div className="flex gap-2 overflow-x-auto px-6 pb-2">
        {series.map((x) => <button key={x} onClick={() => setF(x)} className={`shrink-0 rounded-full px-4 py-2 text-xs ${f === x ? "bg-ink text-cream" : "bg-secondary text-ink"}`}>{x}</button>)}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 px-6">
        {list.map((s, i) => (
          <button key={s.slug} onClick={() => openS(s)} className={`relative overflow-hidden rounded-3xl text-left text-cream ${i % 3 === 0 ? "col-span-2 h-48" : "h-56"}`}>
            <img src={s.img} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink to-transparent" />
            <div className="absolute inset-x-4 bottom-4"><p className="text-[10px] uppercase tracking-widest text-gold-soft">{s.s}</p><p className="font-display text-lg leading-tight">{s.t}</p><p className="text-[11px] text-cream/70">{s.len}</p></div>
          </button>
        ))}
      </div>
    </div>
  );
}
function SermonPlayer({ s, back }: { s: Sermon; back: () => void }) {
  const [notes, setNotes] = useState("");
  return (
    <div className="h-full overflow-y-auto bg-ink text-cream">
      <button onClick={back} aria-label="Back" className="absolute left-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-ink/70"><ChevronLeft className="h-5 w-5" /></button>
      <div className="aspect-video w-full pt-0">
        {/^https?:\/\//i.test(s.video) ? <video src={s.video} poster={s.img} controls className="h-full w-full object-cover" /> : <iframe className="h-full w-full" src={`https://www.youtube.com/embed/${s.video}`} title={s.t} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />}
      </div>
      <div className="p-6">
        <p className="eyebrow text-gold-soft">{s.s} · {s.d}</p>
        <h2 className="mt-2 text-3xl">{s.t}</h2>
        <p className="mt-1 text-sm text-cream/60">{s.sp} · {s.len}</p>
        <p className="mt-4 text-sm leading-relaxed text-cream/80">{s.desc}</p>
        <p className="mt-8 eyebrow text-gold-soft">My notes</p>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Write what God is saying to you…" className="mt-3 h-32 w-full rounded-2xl bg-cream/10 p-4 text-sm outline-none placeholder:text-cream/40" />
      </div>
    </div>
  );
}

/* ---------- Live ---------- */
function LiveScreen() {
  const { content } = useSiteContent();
  const channelId = asRecord(content["mobile-live"])["youtubeChannelId"];
  const copy = asRecord(content["mobile-copy"]);
  const gatherings = asList(content["home-gatherings"]);
  const next = useMemo(() => nextService(gatherings), [gatherings]);
  return (
    <div>
      <Header title={copy["liveTitle"] ?? "Live service"} sub={copy["liveSub"]} />
      <div className="mx-6 overflow-hidden rounded-[28px] bg-ink">
        <div className="aspect-video"><iframe className="h-full w-full" src={liveEmbed(channelId)} title="Live service" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div>
        <div className="flex items-center gap-2 p-4 text-cream">
          <span className="h-2 w-2 animate-pulse rounded-full bg-gold" /><span className="text-xs">If we're not live right now, the next service is {next.name}, {next.at.toLocaleString(undefined, { weekday: "long", hour: "numeric", minute: "2-digit" })}.</span>
        </div>
      </div>
      <p className="mt-8 px-6 eyebrow text-muted-foreground">{copy["gatheringsHeading"]}</p>
      <div className="mt-3 space-y-3 px-6">
        {gatherings.map((gathering, n) => (
          <div key={`${gathering["day"]}-${n}`} className="flex items-center gap-4 rounded-3xl bg-card p-3">
            <img src={gathering["image"]} alt="" className="h-16 w-16 rounded-2xl object-cover" />
            <div><p className="text-xs text-gold">{gathering["day"]} · {gathering["time"]}</p><p className="font-display text-lg text-ink">{gathering["name"]}</p></div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Give ---------- */
function GiveScreen() {
  const { content } = useSiteContent();
  const copy = asRecord(content["mobile-copy"]);
  const bank = asRecord(content["giving-bank"]);
  const options = asRecord(content["giving-options"]);
  const amounts = (options["amounts"] ?? "").split(",").map((value) => value.replace(/[^0-9]/g, "")).filter(Boolean);
  const funds = (options["funds"] ?? "").split(",").map((value) => value.trim()).filter(Boolean);
  const [kind, setKind] = useState(""); const [amt, setAmt] = useState("5000"); const [copied, setCopied] = useState(false);
  const selectedKind = kind || funds[0] || "Tithe";
  return (
    <div>
      <Header title={copy["giveTitle"] ?? "Give"} sub={copy["giveSub"]} />
      <div className="mx-6 rounded-[28px] bg-[image:var(--gradient-gold)] p-6 text-cream">
        <p className="text-xs text-cream/80">Amount (₦)</p>
        <input value={amt} onChange={(e) => setAmt(e.target.value.replace(/\D/g, ""))} inputMode="numeric" className="mt-1 w-full bg-transparent font-display text-5xl outline-none" />
        <div className="mt-4 flex flex-wrap gap-2">
          {amounts.map((v) => <button key={v} onClick={() => setAmt(v)} className="rounded-full bg-cream/20 px-3 py-1 text-xs">₦{Number(v).toLocaleString()}</button>)}
        </div>
      </div>
      <div className="mt-4 flex gap-2 overflow-x-auto px-6">
        {funds.map((k) => <button key={k} onClick={() => setKind(k)} className={`shrink-0 rounded-full px-4 py-2 text-xs ${selectedKind === k ? "bg-ink text-cream" : "bg-secondary text-ink"}`}>{k}</button>)}
      </div>
      <div className="mx-6 mt-6 rounded-3xl bg-card p-5">
        <p className="eyebrow text-muted-foreground">Bank transfer</p>
        <p className="mt-2 font-display text-2xl text-ink">{bank["accountNumber"]}</p>
        <p className="text-xs text-muted-foreground">{bank["bank"]} · {bank["accountName"]}</p>
        <button onClick={() => { navigator.clipboard?.writeText(bank["accountNumber"] ?? ""); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-xs text-cream">
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}{copied ? "Copied" : "Copy account number"}
        </button>
      </div>
      <button className="mx-6 mt-4 w-[calc(100%-3rem)] rounded-2xl bg-ink py-4 text-sm text-cream">{copy["giveButton"]} ₦{Number(amt || 0).toLocaleString()} as {selectedKind.toLowerCase()}</button>
    </div>
  );
}

/* ---------- Profile ---------- */
function ProfileScreen({ p, update, out }: { p: Profile; update: (p: Profile) => void; out: () => void }) {
  const { content } = useSiteContent();
  const copy = asRecord(content["mobile-copy"]);
  const [edit, setEdit] = useState(false); const [draft, setDraft] = useState(p);
  const [reason, setReason] = useState<string>(REASONS[2]); const [msg, setMsg] = useState(""); const [sent, setSent] = useState(false); const [sending, setSending] = useState(false); const [sendErr, setSendErr] = useState("");
  const address = useChurchLocation();
  async function send() {
    if (!msg.trim() || sending) return;
    setSending(true); setSendErr("");
    try {
      await submitMinistryRequest({ reason, name: p.name, email: p.email, phone: p.phone, message: msg, source: "app" });
      setMsg(""); setSent(true); setTimeout(() => setSent(false), 2500);
    } catch (error) {
      setSendErr(error instanceof Error ? error.message : "We could not send your request. Please try again.");
    } finally {
      setSending(false);
    }
  }
  const field = "w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm outline-none focus:border-gold";
  return (
    <div>
      <div className="relative h-44 bg-[image:var(--gradient-gold)]" />
      <div className="-mt-14 px-6">
        <label className="relative block h-28 w-28 overflow-hidden rounded-full border-4 border-background bg-ink">
          {draft.avatar ? <img src={draft.avatar} alt="" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center font-display text-4xl text-cream">{p.name[0]?.toUpperCase()}</span>}
          {edit && <input type="file" accept="image/*" className="absolute inset-0 opacity-0" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => setDraft({ ...draft, avatar: String(r.result) }); r.readAsDataURL(f); }} />}
        </label>
        {edit ? (
          <div className="mt-4 space-y-3">
            <input className={field} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Full name" />
            <input className={field} value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} placeholder="Phone" />
            <textarea className={field} value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} placeholder="A little about you" />
            <div className="flex gap-2">
              <button onClick={() => { update(draft); setEdit(false); }} className="flex-1 rounded-2xl bg-ink py-3 text-sm text-cream">Save</button>
              <button onClick={() => { setDraft(p); setEdit(false); }} className="flex-1 rounded-2xl bg-secondary py-3 text-sm text-ink">Cancel</button>
            </div>
          </div>
        ) : (
          <>
            <h2 className="mt-3 text-3xl text-ink">{p.name}</h2>
            <p className="text-sm text-muted-foreground">{p.email}{p.phone && ` · ${p.phone}`}</p>
            {p.bio && <p className="mt-2 text-sm text-ink/80">{p.bio}</p>}
            <p className="mt-1 text-xs text-muted-foreground">Member since {p.joined}</p>
            <button onClick={() => { setDraft(p); setEdit(true); }} className="mt-4 rounded-full bg-secondary px-5 py-2 text-xs text-ink">Edit profile</button>
          </>
        )}
      </div>
      <div className="mx-6 mt-8 rounded-[28px] bg-ink p-5 text-cream">
        <p className="eyebrow text-gold-soft">{copy["requestHeading"]}</p>
        <select value={reason} onChange={(e) => setReason(e.target.value)} className="mt-3 w-full rounded-xl bg-cream/10 px-3 py-3 text-sm outline-none">
          {REASONS.map((r) => <option key={r} value={r} className="text-ink">{withoutEmDashes(r)}</option>)}
        </select>
        <textarea value={msg} maxLength={2000} onChange={(e) => setMsg(e.target.value)} placeholder="How can we pray or help?" className="mt-3 h-24 w-full rounded-xl bg-cream/10 p-3 text-sm outline-none placeholder:text-cream/40" />
        {sendErr && <p className="mt-2 text-xs text-red-300">{sendErr}</p>}
        <button onClick={() => void send()} disabled={sending} className="mt-3 w-full rounded-xl bg-gold py-3 text-sm disabled:opacity-60">{sending ? "Sending…" : sent ? "Sent, we love you with the love of Christ" : "Send"}</button>
      </div>
      <p className="mx-6 mt-6 text-xs text-muted-foreground">Church: {address}</p>
      <button onClick={out} className="mx-6 mt-4 inline-flex items-center gap-2 text-sm text-gold"><LogOut className="h-4 w-4" />Sign out</button>
    </div>
  );
}
