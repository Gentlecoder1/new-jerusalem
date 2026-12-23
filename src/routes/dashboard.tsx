import { REASONS } from "@/content/ministry";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { churchLogo, SITE_IMAGE_SLOTS } from "@/content/photos";
import { sermons } from "@/content/sermons";
import { DASHBOARD_KEY, DEFAULT_LOCATION, LOCATION_CHANGED, LOCATION_SECTION, mapLinks } from "@/content/location";
import { getCurrentAdmin, signOut } from "@/lib/auth";
import {
  deleteMinistryRequest,
  deleteVisitRequest,
  listMinistryRequests,
  listVisitRequests,
  updateMinistryRequestStatus,
  updateVisitRequestStatus,
  type MinistryRequest,
  type RequestStatus,
  type VisitRequest,
} from "@/lib/requests";
import {
  IMAGE_PLACEHOLDER,
  SITE_IMAGES_BUCKET,
  getSupabaseClient,
  isSupabaseConfigured,
  removeImageFromStorage,
  requireSupabaseClient,
  safeUploadFilename,
  siteImagePath,
  siteImageUrl,
  uploadImageToStorage,
} from "@/lib/supabase";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Content Dashboard — The New Jerusalem Deliverance Ministry" },
      { name: "description", content: "Manage the content of every page and section of the The New Jerusalem Deliverance Ministry website." },
      { property: "og:title", content: "Content Dashboard — The New Jerusalem Deliverance Ministry" },
      { property: "og:description", content: "Edit pages, sermons, events, giving and contact details." },
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

type Field = { key: string; label: string; type?: "text" | "textarea" | "image" | "url" | "video" };

function youtubeId(v: string) {
  const m = v.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  if (m) return m[1];
  return /^[\w-]{11}$/.test(v) ? v : null;
}

function VideoField({ v, set, poster, cls }: { v: string; set: (x: string) => void; poster?: string; cls: string }) {
  const isFile = v.startsWith("blob:") || v.startsWith("data:video");
  const yt = !isFile && v ? youtubeId(v) : null;
  const posterSrc = poster && (poster.startsWith("http") || poster.startsWith("data:")) ? poster : undefined;
  return (
    <div className="mt-1 space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input value={isFile ? "Uploaded video file" : v} onChange={(e) => set(e.target.value)} placeholder="Paste YouTube link, e.g. https://youtu.be/…" className={cls + " mt-0"} />
        <label className="eyebrow shrink-0 cursor-pointer rounded-full border border-border px-4 py-2 text-center hover:border-clay">
          Upload video
          <input type="file" accept="video/*" className="hidden" onChange={(e) => {
            const file = e.target.files?.[0]; if (file) set(URL.createObjectURL(file));
          }} />
        </label>
      </div>
      <div className="aspect-video overflow-hidden rounded-lg bg-ink">
        {isFile ? (
          <video src={v} poster={posterSrc} controls className="h-full w-full object-cover" />
        ) : yt ? (
          <iframe src={`https://www.youtube.com/embed/${yt}`} title="Sermon preview" allowFullScreen className="h-full w-full" />
        ) : posterSrc ? (
          <img src={posterSrc} alt="" className="h-full w-full object-cover opacity-70" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-cream/60">Video preview appears here</div>
        )}
      </div>
    </div>
  );
}
type Section = {
  id: string;
  page: string;
  title: string;
  hint: string;
  kind: "single" | "list";
  fields: Field[];
  itemLabel?: string;
  initial: Record<string, string> | Record<string, string>[];
};

const SECTIONS: Section[] = [
  { id: LOCATION_SECTION, page: "Every page", title: "Church location — Home & About maps", hint: "Set the address used by both maps, directions, the footer and Plan a visit. Saving updates this browser’s preview only; live connections come later.", kind: "single",
    fields: [{ key: "address", label: "Church address / Google Maps search location", type: "textarea" }], initial: { address: DEFAULT_LOCATION } },
  { id: "home-hero", page: "Home page", title: "Hero — background slideshow", hint: "Full-screen fading images/video at the top of the homepage.", kind: "list", itemLabel: "Slide",
    fields: [{ key: "image", label: "Image or video URL", type: "image" }, { key: "caption", label: "Caption" }],
    initial: [{ image: "hero-1.jpg", caption: "A home for every heart" }, { image: "hero-2.jpg", caption: "" }, { image: "hero-3.jpg", caption: "" }] },
  { id: "home-hero-text", page: "Home page", title: "Hero — headline & buttons", hint: "The words and buttons over the slideshow.", kind: "single",
    fields: [{ key: "eyebrow", label: "Small line above headline" }, { key: "headline", label: "Headline" }, { key: "sub", label: "Supporting text", type: "textarea" }, { key: "cta", label: "Button text" }],
    initial: { eyebrow: "Welcome home", headline: "A home for every heart", sub: "Worship, word and community in Okene, Kogi State.", cta: "Plan a visit" } },
  { id: "home-gatherings", page: "Home page", title: "Weekly gatherings", hint: "The three rows: Sunday, Wednesday, Friday.", kind: "list", itemLabel: "Gathering",
    fields: [{ key: "day", label: "Day" }, { key: "name", label: "Name" }, { key: "time", label: "Time" }, { key: "text", label: "Description", type: "textarea" }, { key: "image", label: "Image", type: "image" }],
    initial: [
      { day: "Sunday", name: "Worship & Teachings", time: "8:00 & 10:30 AM", text: "", image: "worship.jpg" },
      { day: "Wednesday", name: "Bible Study & Prayers", time: "6:30 PM", text: "", image: "study.jpg" },
      { day: "Friday", name: "Fellowship & Care", time: "6:00 PM", text: "", image: "fellowship.jpg" },
    ] },
  { id: "home-ministries", page: "Home page", title: "Ministries bento grid", hint: "Mixed-size image tiles.", kind: "list", itemLabel: "Ministry",
    fields: [{ key: "name", label: "Name" }, { key: "text", label: "Short text" }, { key: "image", label: "Image", type: "image" }],
    initial: [{ name: "Youth", text: "", image: "youth.jpg" }, { name: "Choir", text: "", image: "choir.jpg" }, { name: "Baptism", text: "", image: "baptism.jpg" }] },
  { id: "home-testimonies", page: "Home page", title: "Testimonies", hint: "Stories from members.", kind: "list", itemLabel: "Testimony",
    fields: [{ key: "name", label: "Name" }, { key: "quote", label: "Quote", type: "textarea" }],
    initial: [{ name: "Tolu A.", quote: "I walked in a stranger and left with a family." }] },
  { id: "home-marquee", page: "Home page", title: "Scrolling words strip", hint: "Words separated by commas.", kind: "single",
    fields: [{ key: "words", label: "Words", type: "textarea" }], initial: { words: "Worship, Word, Prayer, Community" } },
  { id: "about-story", page: "About page", title: "Our story", hint: "Intro and history.", kind: "single",
    fields: [{ key: "heading", label: "Heading" }, { key: "body", label: "Story", type: "textarea" }, { key: "image", label: "Image", type: "image" }],
    initial: { heading: "Our story", body: "", image: "pastor.jpg" } },
  { id: "about-beliefs", page: "About page", title: "What we believe (pinned scroll cards)", hint: "Cards that slide sideways on scroll.", kind: "list", itemLabel: "Belief",
    fields: [{ key: "title", label: "Title" }, { key: "text", label: "Text", type: "textarea" }, { key: "image", label: "Image", type: "image" }],
    initial: [{ title: "God", text: "", image: "" }, { title: "Scripture", text: "", image: "" }, { title: "Grace", text: "", image: "" }, { title: "Church", text: "", image: "" }] },
  { id: "about-team", page: "About page", title: "Leadership team", hint: "Pastors and staff.", kind: "list", itemLabel: "Leader",
    fields: [{ key: "name", label: "Name" }, { key: "role", label: "Role" }, { key: "image", label: "Photo", type: "image" }],
    initial: [{ name: "Pastor Daniel Okafor", role: "Lead Pastor", image: "pastor.jpg" }, { name: "Rev. Ada Nwosu", role: "Associate Pastor", image: "" }] },
  { id: "sermons-featured", page: "Sermons page", title: "Featured sermon", hint: "The large latest message at the top.", kind: "single",
    fields: [{ key: "slug", label: "Sermon (link name)" }], initial: { slug: sermons[0]?.slug ?? "" } },
  { id: "sermons-list", page: "Sermons page", title: "Sermon archive & sermon pages", hint: "Each sermon opens its own page with video and social links.", kind: "list", itemLabel: "Sermon",
    fields: [{ key: "t", label: "Title" }, { key: "s", label: "Series" }, { key: "sp", label: "Speaker" }, { key: "d", label: "Date" }, { key: "len", label: "Length" }, { key: "desc", label: "Short description", type: "textarea" }, { key: "img", label: "Video cover / preview image (upload)", type: "image" }, { key: "video", label: "Sermon video — upload a video file or paste a YouTube link", type: "video" }, { key: "facebook", label: "Facebook post link", type: "url" }, { key: "instagram", label: "Instagram post link", type: "url" }, { key: "youtube", label: "YouTube post link", type: "url" }, { key: "x", label: "X post link", type: "url" }],
    initial: sermons.map((s) => ({ t: s.t, s: s.s, sp: s.sp, d: s.d, len: s.len, desc: s.desc, video: s.video, img: "", ...s.socials })) },
  { id: "events-list", page: "Events page", title: "Upcoming events", hint: "Event cards with date and registration.", kind: "list", itemLabel: "Event",
    fields: [{ key: "title", label: "Title" }, { key: "date", label: "Date" }, { key: "time", label: "Time" }, { key: "place", label: "Location" }, { key: "text", label: "Description", type: "textarea" }, { key: "image", label: "Image", type: "image" }, { key: "link", label: "Registration link", type: "url" }],
    initial: [{ title: "Harvest Thanksgiving", date: "Nov 15, 2026", time: "10:00 AM", place: "Main Sanctuary", text: "", image: "", link: "" }] },
  { id: "giving-intro", page: "Giving page", title: "Giving introduction", hint: "Heading and message.", kind: "single",
    fields: [{ key: "heading", label: "Heading" }, { key: "body", label: "Message", type: "textarea" }], initial: { heading: "Generosity", body: "" } },
  { id: "giving-bank", page: "Giving page", title: "Bank transfer details", hint: "Shown for direct transfers.", kind: "single",
    fields: [{ key: "bank", label: "Bank name" }, { key: "accountName", label: "Account name" }, { key: "accountNumber", label: "Account number" }],
    initial: { bank: "", accountName: "The New Jerusalem Deliverance Ministry", accountNumber: "" } },
  { id: "giving-impact", page: "Giving page", title: "Impact numbers", hint: "Stats showing what giving achieves.", kind: "list", itemLabel: "Stat",
    fields: [{ key: "value", label: "Number" }, { key: "label", label: "Label" }], initial: [{ value: "1,200", label: "Meals served" }] },
  { id: "visit-expect", page: "Plan a visit page", title: "What to expect", hint: "Arrive, Worship, Kids.", kind: "list", itemLabel: "Step",
    fields: [{ key: "title", label: "Title" }, { key: "text", label: "Text", type: "textarea" }, { key: "image", label: "Image", type: "image" }],
    initial: [{ title: "Arrive", text: "", image: "worship.jpg" }, { title: "Worship", text: "", image: "fellowship.jpg" }, { title: "Kids", text: "", image: "youth.jpg" }] },
  { id: "cta", page: "Every page", title: "“Come as you are” zoom banner", hint: "The expanding image banner above the footer.", kind: "single",
    fields: [{ key: "heading", label: "Heading" }, { key: "text", label: "Text", type: "textarea" }, { key: "image", label: "Background image", type: "image" }, { key: "button", label: "Button text" }],
    initial: { heading: "Come as you are", text: "", image: "", button: "Plan a visit" } },
  { id: "footer-contact", page: "Footer", title: "Visit & contact details", hint: "Church name, address, email and phone.", kind: "single",
    fields: [{ key: "name", label: "Church name" }, { key: "address", label: "Address", type: "textarea" }, { key: "email", label: "Email" }, { key: "phone", label: "Phone" }, { key: "verse", label: "Footer verse" }],
    initial: { name: "The New Jerusalem Deliverance Ministry", address: DEFAULT_LOCATION, email: "hello@newjerusalem.church", phone: "+234 800 000 0000", verse: "The Lord is my shepherd; I shall not want." } },
  { id: "footer-socials", page: "Footer", title: "Social media links", hint: "Church pages linked in the footer.", kind: "single",
    fields: [{ key: "facebook", label: "Facebook", type: "url" }, { key: "instagram", label: "Instagram", type: "url" }, { key: "youtube", label: "YouTube", type: "url" }, { key: "x", label: "X", type: "url" }],
    initial: { facebook: "https://facebook.com", instagram: "https://instagram.com", youtube: "https://youtube.com", x: "https://x.com" } },
];

const KEY = DASHBOARD_KEY;
const VISITS = "__visits";
const REQS = "__requests";
function statusLabel(status: RequestStatus) {
  return status === "new" ? "New" : status === "read" ? "Read" : "Done";
}

function Requests() {
  const [list, setList] = useState<MinistryRequest[]>([]);
  const [f, setF] = useState("All");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setList(await listMinistryRequests());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const changeStatus = async (request: MinistryRequest, status: RequestStatus) => {
    setBusyId(request.id);
    setError(null);
    try {
      await updateMinistryRequestStatus(request.id, status);
      setList((current) => current.map((item) => item.id === request.id ? { ...item, status } : item));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update this request.");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (request: MinistryRequest) => {
    setBusyId(request.id);
    setError(null);
    try {
      await deleteMinistryRequest(request.id);
      setList((current) => current.filter((item) => item.id !== request.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove this request.");
    } finally {
      setBusyId(null);
    }
  };

  const shown = list.filter((r) => f === "All" || r.reason === f);
  return (
    <main className="p-6 md:p-12">
      <p className="eyebrow text-clay">Responses</p>
      <h1 className="mt-2 font-display text-4xl">Requests & messages</h1>
      <p className="mt-2 text-muted-foreground">Everything sent through the Connect page and mobile app — baptism, counselling, prayer, minister visits, appointments, pillars, work, emergencies and suggestions.</p>
      <div className="mt-8 flex max-w-3xl flex-wrap gap-2">
        {["All", ...REASONS].map((r) => (
          <button key={r} onClick={() => setF(r)} className={`rounded-full border px-3 py-1 text-sm ${f === r ? "border-ink bg-ink text-cream" : "border-border"}`}>
            {r} {r === "All" ? list.length : list.filter((x) => x.reason === r).length}
          </button>
        ))}
      </div>
      {error && <div className="mt-6 max-w-3xl rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error} <button onClick={() => void load()} className="underline">Try again</button></div>}
      <div className="mt-6 max-w-3xl space-y-3">
        {loading && <p className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">Loading requests…</p>}
        {!loading && shown.length === 0 && <p className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">Nothing here yet.</p>}
        {shown.map((r) => (
          <div key={r.id} className="rounded-lg border border-border bg-card p-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className={`rounded-full px-3 py-1 text-xs ${r.reason.startsWith("Emergency") ? "bg-gold text-cream" : "bg-secondary"}`}>{r.reason}</span>
              <span className="rounded-full border border-border px-2.5 py-1 text-xs">{statusLabel(r.status)}</span>
              <span className="text-xs uppercase tracking-wide text-muted-foreground">{r.source}</span>
              <p className="font-display text-xl">{r.name}</p>
              <span className="ml-auto text-sm text-muted-foreground">{new Date(r.created_at).toLocaleString()}</span>
            </div>
            <p className="mt-2 text-sm"><a href={`mailto:${r.email}`} className="text-clay break-all">{r.email}</a>{r.phone && <> · <a href={`tel:${r.phone}`}>{r.phone}</a></>}</p>
            {r.message && <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">{r.message}</p>}
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              {r.status === "new" && <button disabled={busyId === r.id} onClick={() => void changeStatus(r, "read")} className="text-clay disabled:opacity-50">Mark read</button>}
              {r.status !== "done" && <button disabled={busyId === r.id} onClick={() => void changeStatus(r, "done")} className="text-clay disabled:opacity-50">Mark done</button>}
              {r.status !== "new" && <button disabled={busyId === r.id} onClick={() => void changeStatus(r, "new")} className="text-clay disabled:opacity-50">Reopen</button>}
              <button disabled={busyId === r.id} onClick={() => void remove(r)} className="text-destructive disabled:opacity-50">Remove</button>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-8 text-sm text-muted-foreground">Live from Supabase. Only approved admins can read these requests.</p>
    </main>
  );
}

function VisitRequests() {
  const [list, setList] = useState<VisitRequest[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setList(await listVisitRequests());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load visit sign-ups.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const changeStatus = async (visit: VisitRequest, status: RequestStatus) => {
    setBusyId(visit.id);
    setError(null);
    try {
      await updateVisitRequestStatus(visit.id, status);
      setList((current) => current.map((item) => item.id === visit.id ? { ...item, status } : item));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update this sign-up.");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (visit: VisitRequest) => {
    setBusyId(visit.id);
    setError(null);
    try {
      await deleteVisitRequest(visit.id);
      setList((current) => current.filter((item) => item.id !== visit.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove this sign-up.");
    } finally {
      setBusyId(null);
    }
  };

  const shown = list.filter((v) => (v.name + v.email).toLowerCase().includes(q.toLowerCase()));
  const guests = list.reduce((n, v) => n + v.guests, 0);
  return (
    <main className="p-6 md:p-12">
      <p className="eyebrow text-clay">Responses</p>
      <h1 className="mt-2 font-display text-4xl">Plan a visit sign-ups</h1>
      <p className="mt-2 text-muted-foreground">People who filled the “Let us know you're coming” form on the Plan a visit page.</p>
      <div className="mt-8 grid max-w-3xl grid-cols-2 gap-4">
        <div className="rounded-lg border border-border bg-card p-5"><p className="eyebrow text-muted-foreground">Sign-ups</p><p className="mt-1 font-display text-3xl">{list.length}</p></div>
        <div className="rounded-lg border border-border bg-card p-5"><p className="eyebrow text-muted-foreground">Total guests</p><p className="mt-1 font-display text-3xl">{guests}</p></div>
      </div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email" className="mt-8 w-full max-w-3xl rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:border-clay" />
      {error && <div className="mt-6 max-w-3xl rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error} <button onClick={() => void load()} className="underline">Try again</button></div>}
      <div className="mt-6 max-w-3xl space-y-3">
        {loading && <p className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">Loading sign-ups…</p>}
        {!loading && shown.length === 0 && <p className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">No sign-ups yet. They'll appear here when someone fills the form.</p>}
        {shown.map((v) => (
          <div key={v.id} className="rounded-lg border border-border bg-card p-5">
            <div className="flex flex-wrap items-center gap-4">
              <div className="min-w-0 flex-1">
                <p className="font-display text-xl">{v.name}</p>
                <a href={`mailto:${v.email}`} className="text-sm text-clay break-all">{v.email}</a>
              </div>
              <span className="rounded-full border border-border px-2.5 py-1 text-xs">{statusLabel(v.status)}</span>
              <p className="text-sm"><span className="text-muted-foreground">Guests:</span> {v.guests}</p>
              <p className="text-sm text-muted-foreground">{new Date(v.created_at).toLocaleString()}</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              {v.status === "new" && <button disabled={busyId === v.id} onClick={() => void changeStatus(v, "read")} className="text-clay disabled:opacity-50">Mark read</button>}
              {v.status !== "done" && <button disabled={busyId === v.id} onClick={() => void changeStatus(v, "done")} className="text-clay disabled:opacity-50">Mark done</button>}
              {v.status !== "new" && <button disabled={busyId === v.id} onClick={() => void changeStatus(v, "new")} className="text-clay disabled:opacity-50">Reopen</button>}
              <button disabled={busyId === v.id} onClick={() => void remove(v)} className="text-destructive disabled:opacity-50">Remove</button>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-8 text-sm text-muted-foreground">Live from Supabase. Only approved admins can read these sign-ups.</p>
    </main>
  );
}

type Data = Record<string, Section["initial"]>;
const defaults = (): Data => Object.fromEntries(SECTIONS.map((s) => [s.id, structuredClone(s.initial)]));

const ADMINS = "__admins";
const IMAGES = "__images";

type AdminRequest = {
  user_id: string;
  email: string;
  full_name: string;
  reason: string;
  status: "pending" | "accepted" | "declined";
  created_at: string;
};

function AdminRequests() {
  const [requests, setRequests] = useState<AdminRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = await requireSupabaseClient();
      const { data, error: queryError } = await supabase
        .from("admin_requests")
        .select("user_id,email,full_name,reason,status,created_at")
        .order("created_at", { ascending: false });
      if (queryError) throw new Error(queryError.message);
      setRequests((data ?? []) as AdminRequest[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load admin requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const decide = async (request: AdminRequest, status: AdminRequest["status"]) => {
    setBusyId(request.user_id);
    setError(null);
    try {
      const supabase = await requireSupabaseClient();
      if (status === "accepted") {
        const { error: insertError } = await supabase.from("admin_users").upsert(
          { user_id: request.user_id, email: request.email },
          { onConflict: "user_id" },
        );
        if (insertError) throw new Error(insertError.message);
      }
      const { error: updateError } = await supabase
        .from("admin_requests")
        .update({ status })
        .eq("user_id", request.user_id);
      if (updateError) throw new Error(updateError.message);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update that request.");
    } finally {
      setBusyId(null);
    }
  };

  const pending = requests.filter((request) => request.status === "pending").length;
  const accepted = requests.filter((request) => request.status === "accepted").length;

  return (
    <main className="p-6 md:p-12">
      <p className="eyebrow text-clay">Responses</p>
      <h1 className="mt-2 font-display text-4xl">Admin requests</h1>
      <p className="mt-2 text-muted-foreground">
        People who created an account and asked for admin access. Accepting adds them to the
        Supabase admin list, which is what allows dashboard and image-upload access.
      </p>
      <div className="mt-8 grid max-w-3xl gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-5">
          <p className="eyebrow text-muted-foreground">Waiting</p>
          <p className="mt-1 font-display text-3xl">{pending}</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <p className="eyebrow text-muted-foreground">Accepted</p>
          <p className="mt-1 font-display text-3xl">{accepted}</p>
        </div>
      </div>
      {error && (
        <p className="mt-6 max-w-3xl rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="mt-8 max-w-3xl space-y-4">
        {loading && <p className="text-muted-foreground">Loading requests…</p>}
        {!loading && requests.length === 0 && (
          <p className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
            No admin requests yet.
          </p>
        )}
        {requests.map((request) => (
          <div
            key={request.user_id}
            className="flex flex-wrap items-start gap-4 rounded-lg border border-border bg-card p-5"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink font-display text-xl italic text-cream">
              {(request.full_name || request.email)[0]?.toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-2xl">{request.full_name || "Unnamed admin"}</p>
              <p className="text-sm text-muted-foreground">
                {request.email} · {new Date(request.created_at).toLocaleDateString()}
              </p>
              {request.reason && <p className="mt-2 text-sm">{request.reason}</p>}
            </div>
            {request.status === "pending" ? (
              <div className="flex gap-2">
                <button
                  disabled={busyId === request.user_id}
                  onClick={() => void decide(request, "accepted")}
                  className="eyebrow rounded-full bg-ink px-5 py-2 text-cream hover:bg-clay disabled:opacity-50"
                >
                  Accept
                </button>
                <button
                  disabled={busyId === request.user_id}
                  onClick={() => void decide(request, "declined")}
                  className="eyebrow rounded-full border border-border px-5 py-2 hover:border-destructive hover:text-destructive disabled:opacity-50"
                >
                  Decline
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1 text-xs ${request.status === "accepted" ? "bg-ink text-cream" : "bg-secondary"}`}
                >
                  {request.status === "accepted" ? "Accepted" : "Declined"}
                </span>
                {request.status === "declined" && (
                  <button
                    disabled={busyId === request.user_id}
                    onClick={() => void decide(request, "pending")}
                    className="text-sm text-muted-foreground hover:text-foreground disabled:opacity-50"
                  >
                    Undo
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}

type SiteImageRow = {
  slot_key: string;
  storage_path: string;
  alt_text: string;
  updated_at: string | null;
};

function SiteImages() {
  const [rows, setRows] = useState<Record<string, SiteImageRow>>({});
  const [uploaded, setUploaded] = useState<Set<string>>(new Set());
  const [versions, setVersions] = useState<Record<string, number>>({});
  const [broken, setBroken] = useState<Set<string>>(new Set());
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = await requireSupabaseClient();
      const [{ data, error: rowsError }, { data: files, error: filesError }] =
        await Promise.all([
          supabase
            .from("site_images")
            .select("slot_key,storage_path,alt_text,updated_at"),
          supabase.storage.from(SITE_IMAGES_BUCKET).list("slots", { limit: 100 }),
        ]);
      if (rowsError) throw new Error(rowsError.message);
      if (filesError) throw new Error(filesError.message);
      setRows(
        Object.fromEntries(((data ?? []) as SiteImageRow[]).map((row) => [row.slot_key, row])),
      );
      setUploaded(new Set((files ?? []).map((file) => file.name)));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load website images from Supabase.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const upload = async (slot: (typeof SITE_IMAGE_SLOTS)[number], file: File) => {
    setBusyKey(slot.key);
    setError(null);
    setSuccess(null);
    try {
      const supabase = await requireSupabaseClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      await uploadImageToStorage(siteImagePath(slot.key), file);
      const { error: upsertError } = await supabase.from("site_images").upsert(
        {
          slot_key: slot.key,
          storage_path: siteImagePath(slot.key),
          alt_text: slot.alt,
          updated_by: user?.id ?? null,
        },
        { onConflict: "slot_key" },
      );
      if (upsertError) throw new Error(upsertError.message);
      setBroken((current) => {
        const next = new Set(current);
        next.delete(slot.key);
        return next;
      });
      setVersions((current) => ({ ...current, [slot.key]: Date.now() }));
      setSuccess(`${slot.label} uploaded. The website now fetches it from Supabase Storage.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Could not upload ${slot.label}.`);
    } finally {
      setBusyKey(null);
    }
  };

  const remove = async (slot: (typeof SITE_IMAGE_SLOTS)[number]) => {
    if (!window.confirm(`Remove the current ${slot.label} image from the website?`)) return;
    setBusyKey(slot.key);
    setError(null);
    setSuccess(null);
    try {
      await removeImageFromStorage(siteImagePath(slot.key));
      setBroken((current) => new Set(current).add(slot.key));
      setSuccess(`${slot.label} removed. A placeholder will show until you upload a replacement.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Could not remove ${slot.label}.`);
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <main className="p-5 md:p-10">
      <p className="eyebrow text-clay">Website media</p>
      <h1 className="mt-2 font-display text-4xl">Website images</h1>
      <p className="mt-2 max-w-3xl text-muted-foreground">
        Upload each image once here. It is stored in your own Supabase bucket
        (<code>{SITE_IMAGES_BUCKET}</code>) and the public website fetches that same slot
        wherever the image appears. JPG, PNG, WebP, AVIF or GIF, up to 10 MB.
      </p>

      {!isSupabaseConfigured && (
        <p className="mt-6 rounded-lg border border-gold/50 bg-gold/10 p-4 text-sm">
          Supabase environment variables are missing, so uploads cannot work yet.
        </p>
      )}
      {error && (
        <p className="mt-6 rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </p>
      )}
      {success && (
        <p className="mt-6 rounded-lg border border-border bg-card p-4 text-sm">{success}</p>
      )}
      {loading && <p className="mt-8 text-muted-foreground">Checking Supabase Storage…</p>}

      <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {SITE_IMAGE_SLOTS.map((slot) => {
          const hasImage = uploaded.has(slot.key) && !broken.has(slot.key);
          const updatedAt = rows[slot.key]?.updated_at;
          return (
            <section
              key={slot.key}
              className="overflow-hidden rounded-2xl border border-border bg-card shadow-lift"
            >
              <div className="aspect-[4/3] bg-muted">
                <img
                  src={
                    hasImage
                      ? siteImageUrl(slot.key, versions[slot.key])
                      : IMAGE_PLACEHOLDER
                  }
                  alt={slot.alt}
                  className={`h-full w-full ${slot.key === "church-logo" ? "object-contain p-6" : "object-cover"}`}
                  onError={() =>
                    setBroken((current) => new Set(current).add(slot.key))
                  }
                />
              </div>
              <div className="space-y-3 p-5">
                <div>
                  <h2 className="font-display text-2xl">{slot.label}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{slot.usedFor}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Slot: <code>slots/{slot.key}</code>
                    {updatedAt
                      ? ` · Updated ${new Date(updatedAt).toLocaleString()}`
                      : " · Not uploaded yet"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <label
                    className={`eyebrow rounded-full bg-ink px-5 py-2.5 text-cream hover:bg-clay ${busyKey === slot.key ? "pointer-events-none opacity-50" : "cursor-pointer"}`}
                  >
                    {busyKey === slot.key
                      ? "Working…"
                      : hasImage
                        ? "Replace image"
                        : "Upload image"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                      className="hidden"
                      disabled={busyKey === slot.key}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        event.target.value = "";
                        if (file) void upload(slot, file);
                      }}
                    />
                  </label>
                  {hasImage && (
                    <button
                      type="button"
                      disabled={busyKey === slot.key}
                      onClick={() => void remove(slot)}
                      className="eyebrow rounded-full border border-border px-5 py-2.5 hover:border-destructive hover:text-destructive disabled:opacity-50"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}

const OVERVIEW = "__overview";

function Overview({ go }: { go: (id: string) => void }) {
  const [counts, setCounts] = useState({ visits: 0, reqs: 0, admins: 0 });
  useEffect(() => {
    void getSupabaseClient().then(async (supabase) => {
      if (!supabase) return;
      const [visits, reqs, admins] = await Promise.all([
        supabase.from("visit_requests").select("id", { count: "exact", head: true }),
        supabase.from("ministry_requests").select("id", { count: "exact", head: true }),
        supabase
          .from("admin_requests")
          .select("user_id", { count: "exact", head: true })
          .eq("status", "pending"),
      ]);
      setCounts({
        visits: visits.count ?? 0,
        reqs: reqs.count ?? 0,
        admins: admins.count ?? 0,
      });
    });
  }, []);
  const stats = [
    { label: "Visit sign-ups", value: counts.visits, note: "People planning to come", id: VISITS, tone: "bg-clay text-cream" },
    { label: "Requests & messages", value: counts.reqs, note: "Prayer, counselling, baptism…", id: REQS, tone: "bg-gold text-cream" },
    { label: "Admin requests", value: counts.admins, note: "Waiting for your answer", id: ADMINS, tone: "bg-ink text-cream" },
    { label: "Website images", value: SITE_IMAGE_SLOTS.length, note: "Supabase image slots", id: IMAGES, tone: "bg-card text-foreground border border-border" },
    { label: "Sermons", value: sermons.length, note: "In the sermon library", id: "sermons", tone: "bg-card text-foreground border border-border" },
  ];
  const pages = [...new Set(SECTIONS.map((s) => s.page))];
  const hour = new Date().getHours();
  return (
    <main className="space-y-8 p-5 md:p-10">
      <section className="grain relative overflow-hidden rounded-2xl bg-ink p-8 text-cream md:p-10">
        <img src={churchLogo} alt="" className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 opacity-15" />
        <p className="eyebrow text-gold-soft">{hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"}</p>
        <h1 className="mt-3 font-display text-4xl italic md:text-5xl">I love you, with the love of Christ.</h1>
        <p className="mt-3 max-w-xl text-cream/70">Here is what is happening across the website today. Pick a card or a page below to start editing.</p>
      </section>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((s) => (
          <button key={s.label} onClick={() => go(s.id)} className={`group rounded-2xl p-6 text-left shadow-lift transition-transform hover:-translate-y-1 ${s.tone}`}>
            <p className="eyebrow opacity-80">{s.label}</p>
            <p className="mt-4 font-display text-6xl leading-none">{s.value}</p>
            <p className="mt-3 text-sm opacity-75">{s.note}</p>
            <p className="eyebrow mt-5 opacity-70 transition-opacity group-hover:opacity-100">Open →</p>
          </button>
        ))}
      </section>
      <section className="rounded-2xl border border-border bg-card p-6 md:p-8">
        <p className="eyebrow text-clay">Website pages</p>
        <h2 className="mt-1 font-display text-3xl">Edit by page</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {pages.map((p) => {
            const list = SECTIONS.filter((s) => s.page === p);
            return (
              <div key={p} className="rounded-xl border border-border bg-background p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-display text-xl italic">{p}</p>
                  <span className="eyebrow text-[10px] text-muted-foreground">{list.length} sections</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {list.map((s) => (
                    <button key={s.id} onClick={() => go(s.id)} className="rounded-full bg-muted px-3 py-1.5 text-xs text-foreground transition-colors hover:bg-clay hover:text-cream">
                      {s.title.split(" — ")[0]}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const [state, setState] = useState<
    | { status: "checking" }
    | { status: "allowed"; email: string | null }
    | { status: "denied"; email: string | null; error?: string }
  >({ status: "checking" });

  useEffect(() => {
    let cancelled = false;
    void getCurrentAdmin().then((current) => {
      if (cancelled) return;
      if (!current.userId) {
        navigate({ to: "/admin", replace: true });
      } else if (current.isAdmin) {
        setState({ status: "allowed", email: current.email });
      } else {
        setState({
          status: "denied",
          email: current.email,
          ...(current.error ? { error: current.error } : {}),
        });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  if (state.status === "checking") {
    return (
      <main className="grid min-h-screen place-items-center bg-ink px-5 text-center text-cream">
        <div>
          <p className="font-display text-4xl italic">New Jerusalem</p>
          <p className="mt-3 text-cream/65">Checking your admin access…</p>
        </div>
      </main>
    );
  }

  if (state.status === "denied") {
    return (
      <main className="grid min-h-screen place-items-center bg-ink px-5 text-center text-cream">
        <div className="max-w-lg rounded-2xl border border-cream/15 bg-cream/5 p-8">
          <p className="eyebrow text-gold-soft">Admin access</p>
          <h1 className="mt-3 font-display text-4xl italic">Approval needed</h1>
          <p className="mt-4 text-cream/70">
            {state.error ??
              `${state.email ?? "This account"} is signed in, but it has not been approved as a website admin yet.`}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="eyebrow rounded-full border border-cream/25 px-6 py-3 text-cream hover:border-gold"
            >
              Back to website
            </Link>
            <button
              type="button"
              onClick={() => void signOut().then(() => navigate({ to: "/admin" }))}
              className="eyebrow rounded-full bg-gold px-6 py-3 text-ink hover:bg-gold-soft"
            >
              Sign out
            </button>
          </div>
        </div>
      </main>
    );
  }

  return <DashboardContent adminEmail={state.email} />;
}

function DashboardContent({ adminEmail }: { adminEmail: string | null }) {
  const [data, setData] = useState<Data>(defaults);
  const [active, setActive] = useState(OVERVIEW);
  const [saved, setSaved] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setData({ ...defaults(), ...JSON.parse(raw) });
    } catch {}
  }, []);

  const section = SECTIONS.find((s) => s.id === active) ?? SECTIONS[0];
  if (!section) return null;
  const pages = [...new Set(SECTIONS.map((s) => s.page))];
  const value = data[section.id];
  const isVisits = active === VISITS;
  const go = (id: string) => { setActive(id); setOpen(false); window.scrollTo({ top: 0 }); };
  const match = (t: string) => t.toLowerCase().includes(q.toLowerCase());

  const update = (v: Section["initial"]) => setData((d) => ({ ...d, [section.id]: v }));
  const save = () => {
    localStorage.setItem(KEY, JSON.stringify(data));
    window.dispatchEvent(new Event(LOCATION_CHANGED));
    setSaved(new Date().toLocaleTimeString());
  };
  const reset = () => update(structuredClone(section.initial));

  const navBtn = (id: string, label: string, sub?: string) => (
    <button key={id} onClick={() => go(id)}
      className={`group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-all ${active === id ? "bg-cream/10 text-cream" : "text-cream/65 hover:bg-cream/5 hover:text-cream"}`}>
      <span className={`h-5 w-1 shrink-0 rounded-full transition-colors ${active === id ? "bg-gold" : "bg-transparent group-hover:bg-cream/20"}`} />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {sub && <span className="shrink-0 rounded-full bg-gold/90 px-2 py-0.5 text-[10px] text-cream">{sub}</span>}
    </button>
  );
  const crumb = active === OVERVIEW ? "Overview" : active === IMAGES ? "Website images" : active === ADMINS ? "Admin requests" : active === REQS ? "Requests & messages" : isVisits ? "Plan a visit sign-ups" : section.title;
  const group = active === OVERVIEW ? "Dashboard" : active === IMAGES ? "Website media" : isVisits || active === REQS || active === ADMINS ? "Responses" : section.page;

  return (
    <div className="min-h-screen bg-muted/60 text-foreground lg:grid lg:grid-cols-[290px_1fr]">
      {open && <div onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-ink/60 backdrop-blur-sm lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[290px] flex-col bg-ink text-cream transition-transform duration-300 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center gap-3 px-5 py-5">
          <img src={churchLogo} alt="" className="h-11 w-11 shrink-0 rounded-xl bg-cream p-1 object-contain" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-xl italic">New Jerusalem</p>
            <p className="eyebrow text-[9px] text-gold-soft">Admin dashboard</p>
          </div>
          <button onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-full p-1.5 text-cream/70 hover:text-cream lg:hidden"><X className="h-6 w-6" /></button>
        </div>
        <div className="px-4 pb-3">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a section…" aria-label="Find a section"
            className="w-full rounded-lg border border-cream/10 bg-cream/5 px-3 py-2 text-sm text-cream outline-hidden placeholder:text-cream/40 focus:border-gold/60" />
        </div>
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-3">
          <div className="space-y-1">
            {navBtn(OVERVIEW, "Overview")}
            {navBtn(IMAGES, "Website images")}
          </div>
          <div className="space-y-1">
            <p className="eyebrow mb-2 px-3 text-[10px] text-cream/40">Responses</p>
            {navBtn(VISITS, "Plan a visit sign-ups")}
            {navBtn(REQS, "Requests & messages")}
            {navBtn(ADMINS, "Admin requests")}
          </div>
          {pages.map((p) => {
            const list = SECTIONS.filter((s) => s.page === p && (!q || match(s.title) || match(p)));
            if (!list.length) return null;
            return (
              <div key={p} className="space-y-1">
                <p className="eyebrow mb-2 px-3 text-[10px] text-cream/40">{p}</p>
                {list.map((s) => navBtn(s.id, s.title))}
              </div>
            );
          })}
        </nav>
        <div className="m-3 rounded-xl bg-cream/5 p-4">
          <p className="text-sm text-cream/80">Website images save live to Supabase Storage. Other section changes are still drafts in this browser.</p>
          <Link to="/" className="eyebrow mt-3 inline-block text-gold-soft hover:text-cream">View website →</Link>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex items-center gap-4 bg-ink px-5 py-4 text-cream md:px-10">
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-full p-1.5 text-cream hover:text-gold-soft lg:hidden"><Menu className="h-6 w-6" /></button>
          <div className="min-w-0 flex-1">
            <p className="eyebrow truncate text-[10px] text-cream/50">{group}</p>
            <p className="truncate font-display text-xl italic">{crumb}</p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden max-w-52 text-right text-xs leading-tight text-cream/60 sm:block">Signed in as<br /><span className="block truncate text-cream">{adminEmail ?? "Church admin"}</span></span>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold font-display text-lg italic text-cream">{(adminEmail ?? "A")[0]?.toUpperCase()}</span>
            <button
              type="button"
              onClick={() => void signOut().then(() => { window.location.href = "/admin"; })}
              className="eyebrow rounded-full border border-cream/20 px-4 py-2 text-cream/80 hover:border-gold hover:text-cream"
            >
              Sign out
            </button>
          </div>
        </header>
        {active === OVERVIEW ? <Overview go={go} /> : active === IMAGES ? <SiteImages /> : active === ADMINS ? <AdminRequests /> : active === REQS ? <Requests /> : isVisits ? <VisitRequests /> : <main className="p-5 md:p-10">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-lift md:p-10">
          <p className="eyebrow text-clay">{section.page}</p>
          <h1 className="mt-2 font-display text-4xl">{section.title}</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">{section.hint}</p>

          <div className="mt-10 max-w-3xl space-y-6">
            {section.kind === "single" ? (
              <Fields fields={section.fields} value={value as Record<string, string>} onChange={update} uploadFolder={section.id} />
            ) : (
              <>
                {(value as Record<string, string>[]).map((item, i, arr) => (
                  <div key={i} className="rounded-xl border border-border bg-background p-6">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <p className="font-display text-xl italic"><span className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-clay text-sm not-italic text-cream">{i + 1}</span>{section.itemLabel}</p>
                      <div className="flex gap-3 text-sm text-muted-foreground">
                        <button disabled={i === 0} onClick={() => { const a = [...arr]; const current = a[i]; const previous = a[i - 1]; if (!current || !previous) return; a[i - 1] = current; a[i] = previous; update(a); }} className="hover:text-foreground disabled:opacity-30">Move up</button>
                        <button disabled={i === arr.length - 1} onClick={() => { const a = [...arr]; const current = a[i]; const next = a[i + 1]; if (!current || !next) return; a[i + 1] = current; a[i] = next; update(a); }} className="hover:text-foreground disabled:opacity-30">Move down</button>
                        <button onClick={() => update(arr.filter((_, j) => j !== i))} className="text-destructive">Remove</button>
                      </div>
                    </div>
                    <Fields fields={section.fields} value={item} onChange={(v) => update(arr.map((x, j) => (j === i ? v : x)))} uploadFolder={section.id} />
                  </div>
                ))}
                <button onClick={() => update([...(value as Record<string, string>[]), Object.fromEntries(section.fields.map((f) => [f.key, ""]))])}
                  className="w-full rounded-xl border border-dashed border-border py-4 text-muted-foreground hover:border-clay hover:text-clay">
                  + Add {section.itemLabel?.toLowerCase()}
                </button>
              </>
            )}
          </div>

          {section.id === LOCATION_SECTION && <div className="mt-8 max-w-3xl">
            <p className="mb-3 text-sm text-muted-foreground">Map preview — save changes to update the website on this browser.</p>
            <iframe title="Church location preview" src={mapLinks((value as Record<string, string>)["address"] ?? DEFAULT_LOCATION).embed} className="aspect-video w-full rounded-xl border border-border" />
          </div>}
          </div>

          <div className="sticky bottom-4 mt-6 flex flex-wrap items-center gap-4 rounded-2xl bg-ink px-5 py-4 text-cream shadow-lift">
            <button onClick={save} className="eyebrow rounded-full bg-gold px-8 py-3 text-cream hover:bg-gold-soft hover:text-ink">Save</button>
            <button onClick={reset} className="eyebrow text-cream/70 hover:text-cream">Reset</button>
            <span className="text-sm text-cream/60">{saved ? `Saved at ${saved} — location maps update in this browser only; other content remains a draft.` : "Location settings update this browser’s website preview when saved. Other content stays a draft."}</span>
          </div>
        </main>}
      </div>
    </div>
  );
}

function ImageField({
  value,
  set,
  cls,
  uploadFolder,
}: {
  value: string;
  set: (x: string) => void;
  cls: string;
  uploadFolder: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const preview =
    value.startsWith("http") || value.startsWith("data:") || value.startsWith("/")
      ? value
      : "";

  const upload = async (file: File) => {
    setBusy(true);
    setError(null);
    try {
      const path = `uploads/${uploadFolder}/${Date.now()}-${safeUploadFilename(file.name)}`;
      const url = await uploadImageToStorage(path, file);
      set(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not upload that image.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-1">
      <div className="flex flex-wrap items-center gap-3">
        <div className="h-14 w-20 shrink-0 overflow-hidden rounded bg-muted">
          {preview ? (
            <img src={preview} alt="" className="h-full w-full object-cover" />
          ) : null}
        </div>
        <input
          value={value.startsWith("data:") ? "Uploaded image" : value}
          onChange={(event) => set(event.target.value)}
          placeholder="Paste image link or upload to Supabase"
          className={cls + " mt-0 min-w-52 flex-1"}
        />
        <label
          className={`eyebrow shrink-0 rounded-full border border-border px-4 py-2 hover:border-clay ${busy ? "pointer-events-none opacity-50" : "cursor-pointer"}`}
        >
          {busy ? "Uploading…" : "Upload"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            className="hidden"
            disabled={busy}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void upload(file);
            }}
          />
        </label>
        {value && (
          <button
            type="button"
            onClick={() => set("")}
            className="text-sm text-destructive"
          >
            Clear
          </button>
        )}
      </div>
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
      <p className="mt-2 text-xs text-muted-foreground">
        Uploads go to your Supabase <code>{SITE_IMAGES_BUCKET}</code> bucket. Save the
        section afterwards to keep the image link in this dashboard draft.
      </p>
    </div>
  );
}

function Fields({
  fields,
  value,
  onChange,
  uploadFolder,
}: {
  fields: Field[];
  value: Record<string, string>;
  onChange: (v: Record<string, string>) => void;
  uploadFolder: string;
}) {
  const cls =
    "mt-1 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm outline-hidden transition-colors focus:border-clay focus:ring-3 focus:ring-clay/15";
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((f) => {
        const v = value[f.key] ?? "";
        const set = (x: string) => onChange({ ...value, [f.key]: x });
        return (
          <label
            key={f.key}
            className={`block ${f.type === "textarea" || f.type === "image" || f.type === "video" ? "sm:col-span-2" : ""}`}
          >
            <span className="text-sm font-medium">{f.label}</span>
            {f.type === "textarea" ? (
              <textarea
                rows={3}
                value={v}
                onChange={(e) => set(e.target.value)}
                className={cls}
              />
            ) : f.type === "video" ? (
              <VideoField v={v} set={set} poster={value["img"] ?? ""} cls={cls} />
            ) : f.type === "image" ? (
              <ImageField value={v} set={set} cls={cls} uploadFolder={uploadFolder} />
            ) : (
              <input
                type={f.type === "url" ? "url" : "text"}
                value={v}
                onChange={(e) => set(e.target.value)}
                className={cls}
              />
            )}
          </label>
        );
      })}
    </div>
  );
}
