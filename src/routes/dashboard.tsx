import { REASONS } from "@/content/ministry";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { churchLogo, SITE_IMAGE_SLOTS } from "@/content/photos";
import {
  DEFAULT_SITE_CONTENT,
  deleteSiteContentSection,
  fetchPublishedSiteContent,
  saveSiteContentSection,
  sermonsFromContent,
  useSiteContent,
  type ContentRecord,
  type ContentValue,
} from "@/content/site-content";
import { DEFAULT_LOCATION, LOCATION_SECTION, mapLinks } from "@/content/location";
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
  uploadVideoToStorage,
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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const yt = v ? youtubeId(v) : null;
  const direct = /^https?:\/\//i.test(v) && !yt ? v : null;
  const posterSrc = poster && (poster.startsWith("http") || poster.startsWith("data:")) ? poster : undefined;
  const upload = async (file: File) => {
    setBusy(true); setError(null); window.dispatchEvent(new CustomEvent("dashboard-upload", { detail: 1 }));
    try {
      const url = await uploadVideoToStorage(`sermons/${Date.now()}-${safeUploadFilename(file.name)}`, file);
      set(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not upload that video.");
    } finally { setBusy(false); window.dispatchEvent(new CustomEvent("dashboard-upload", { detail: -1 })); }
  };
  return (
    <div className="mt-1 space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input value={v} onChange={(e) => set(e.target.value)} placeholder="Paste YouTube link, e.g. https://youtu.be/…" className={cls + " mt-0"} />
        <label className={`eyebrow shrink-0 rounded-full border border-border px-4 py-2 text-center hover:border-clay ${busy ? "pointer-events-none opacity-50" : "cursor-pointer"}`}>
          {busy ? "Uploading…" : "Upload video"}
          <input type="file" accept="video/mp4,video/webm,video/quicktime" className="hidden" disabled={busy} onChange={(e) => { const file=e.target.files?.[0]; e.target.value=""; if(file) void upload(file); }} />
        </label>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="aspect-video overflow-hidden rounded-lg bg-ink">
        {direct ? <video src={direct} poster={posterSrc} controls className="h-full w-full object-cover" /> : yt ? (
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
  initial: ContentValue;
};

const section = (
  id: string,
  page: string,
  title: string,
  hint: string,
  kind: Section["kind"],
  fields: Field[],
  itemLabel?: string,
): Section => ({
  id,
  page,
  title,
  hint,
  kind,
  fields,
  ...(itemLabel ? { itemLabel } : {}),
  initial: structuredClone(DEFAULT_SITE_CONTENT[id] ?? (kind === "list" ? [] : {})),
});

const heroFields: Field[] = [
  { key: "image", label: "Hero image", type: "image" },
  { key: "eyebrow", label: "Small line" },
  { key: "script", label: "Accent line" },
  { key: "title", label: "Title", type: "textarea" },
];


const copyFields = (keys: string[]): Field[] => keys.map((key) => ({ key, label: key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()), type: /text|desc|heading|success|members|involvedText|previewText/i.test(key) ? "textarea" : "text" }));

const SECTIONS: Section[] = [
  section(LOCATION_SECTION, "Every page", "Church location — maps & footer", "Address used by maps, directions, footer and Plan a visit.", "single", [
    { key: "address", label: "Church address / Google Maps search location", type: "textarea" },
  ]),
  section("home-hero", "Home page", "Hero — background slideshow", "Slides shown at the top of the homepage. ", "list", [
    { key: "image", label: "Image", type: "image" },
    { key: "caption", label: "Accent caption" },
  ], "Slide"),
  section("home-hero-text", "Home page", "Hero — headline & buttons", "Words and buttons over the homepage slideshow.", "single", [
    { key: "eyebrow", label: "Small line" },
    { key: "headline", label: "Headline" },
    { key: "sub", label: "Supporting text", type: "textarea" },
    { key: "cta", label: "Main button text" },
    { key: "secondaryCta", label: "Second button text" },
  ]),
  section("home-welcome", "Home page", "Welcome section", "Intro text and collage images below the hero.", "single", [
    { key: "eyebrow", label: "Small line" },
    { key: "heading", label: "Heading", type: "textarea" },
    { key: "body", label: "Body", type: "textarea" },
    { key: "linkText", label: "Link text" },
    { key: "image", label: "Main image", type: "image" },
    { key: "secondaryImage", label: "Second image", type: "image" },
    { key: "script", label: "Accent text" },
  ]),
  section("home-marquee", "Home page", "Scrolling words strip", "Words separated by commas.", "single", [
    { key: "words", label: "Words", type: "textarea" },
  ]),
  section("home-gatherings", "Home page", "Weekly gatherings", "Gathering rows on Home, Plan a visit and the mobile app.", "list", [
    { key: "day", label: "Day" },
    { key: "name", label: "Name" },
    { key: "time", label: "Time" },
    { key: "text", label: "Description", type: "textarea" },
    { key: "image", label: "Image", type: "image" },
  ], "Gathering"),
  section("home-ministries", "Home page", "Ministries bento grid", "Ministry tiles on the homepage. ", "list", [
    { key: "name", label: "Name" },
    { key: "text", label: "Short text", type: "textarea" },
    { key: "image", label: "Image", type: "image" },
  ], "Ministry"),
  section("home-scripture", "Home page", "Scripture interlude", "Large scripture section on the homepage.", "single", [
    { key: "quote", label: "Quote", type: "textarea" },
    { key: "reference", label: "Reference" },
    { key: "image", label: "Background image", type: "image" },
  ]),
  section("about-hero", "About page", "Page hero", "Top banner on the About page.", "single", heroFields),
  section("about-story", "About page", "Our story intro", "Opening story text on the About page.", "single", [
    { key: "heading", label: "Heading / story", type: "textarea" },
    { key: "body", label: "Extra body text", type: "textarea" },
    { key: "image", label: "Image", type: "image" },
  ]),
  section("about-timeline", "About page", "Timeline", "Journey entries on the About page.", "list", [
    { key: "year", label: "Year" },
    { key: "text", label: "Text", type: "textarea" },
    { key: "image", label: "Image", type: "image" },
  ], "Timeline entry"),
  section("about-beliefs", "About page", "What we believe", "Pinned belief cards on the About page.", "list", [
    { key: "title", label: "Title" },
    { key: "text", label: "Text", type: "textarea" },
    { key: "image", label: "Image", type: "image" },
  ], "Belief"),
  section("home-testimonies", "About page", "Testimonies", "Testimony cards. ", "list", [
    { key: "quote", label: "Quote", type: "textarea" },
    { key: "name", label: "Name" },
    { key: "since", label: "Member since / caption" },
    { key: "image", label: "Photo", type: "image" },
  ], "Testimony"),
  section("about-team", "About page", "Leadership team", "First person is shown as the lead; add more leaders below.", "list", [
    { key: "name", label: "Name" },
    { key: "role", label: "Role" },
    { key: "bio", label: "Bio", type: "textarea" },
    { key: "image", label: "Photo", type: "image" },
  ], "Leader"),
  section("sermons-hero", "Sermons page", "Page hero", "Top banner on the Sermons page.", "single", heroFields),
  section("sermons-featured", "Sermons page", "Featured sermon", "Slug of the sermon to feature. Leave blank to feature the first sermon.", "single", [
    { key: "slug", label: "Sermon slug" },
  ]),
  section("sermons-list", "Sermons page", "Sermons", "Home shows the first three. The published list is used on Home, Sermons, sermon pages and the mobile app.", "list", [
    { key: "t", label: "Title" },
    { key: "slug", label: "Slug (optional — generated from title)" },
    { key: "s", label: "Series" },
    { key: "sp", label: "Speaker" },
    { key: "d", label: "Date" },
    { key: "len", label: "Length" },
    { key: "desc", label: "Description", type: "textarea" },
    { key: "img", label: "Cover image (upload)", type: "image" },
    { key: "video", label: "YouTube link or video ID", type: "video" },
    { key: "facebook", label: "Facebook post link", type: "url" },
    { key: "instagram", label: "Instagram post link", type: "url" },
    { key: "youtube", label: "YouTube post link", type: "url" },
    { key: "x", label: "X post link", type: "url" },
  ], "Sermon"),
  section("events-hero", "Events page", "Page hero", "Top banner on the Events page.", "single", heroFields),
  section("events-list", "Events page", "Upcoming events", "First event is featured; all events appear as cards and on Home.", "list", [
    { key: "title", label: "Title" },
    { key: "date", label: "Date (e.g. Dec 24, 2026)" },
    { key: "time", label: "Time" },
    { key: "place", label: "Location" },
    { key: "text", label: "Description", type: "textarea" },
    { key: "image", label: "Image", type: "image" },
    { key: "link", label: "Registration link", type: "url" },
  ], "Event"),
  section("giving-hero", "Giving page", "Page hero", "Top banner on the Giving page.", "single", heroFields),
  section("giving-intro", "Giving page", "Giving introduction", "Heading, message and scripture on the Giving page.", "single", [
    { key: "eyebrow", label: "Small line" },
    { key: "heading", label: "Heading", type: "textarea" },
    { key: "body", label: "Message", type: "textarea" },
    { key: "quote", label: "Scripture quote", type: "textarea" },
    { key: "reference", label: "Reference" },
  ]),
  section("giving-options", "Giving page", "Amounts & funds", "Comma-separated giving amounts and fund names.", "single", [
    { key: "amounts", label: "Amounts", type: "textarea" },
    { key: "funds", label: "Funds", type: "textarea" },
  ]),
  section("giving-bank", "Giving page", "Bank transfer details", "Shown on the Giving page and mobile app.", "single", [
    { key: "bank", label: "Bank name" },
    { key: "accountName", label: "Account name" },
    { key: "accountNumber", label: "Account number" },
  ]),
  section("giving-impact", "Giving page", "Impact numbers", "Stats showing what giving achieves.", "list", [
    { key: "value", label: "Number" },
    { key: "label", label: "Label" },
    { key: "image", label: "Image", type: "image" },
  ], "Stat"),
  section("visit-hero", "Plan a visit page", "Page hero", "Top banner on Plan a visit.", "single", heroFields),
  section("visit-expect", "Plan a visit page", "What to expect", "Arrive, Worship, Kids and any other visit steps.", "list", [
    { key: "title", label: "Title" },
    { key: "text", label: "Text", type: "textarea" },
    { key: "image", label: "Image", type: "image" },
  ], "Step"),
  section("ministry-hero", "Ministry page", "Page hero", "Top banner on the Ministry page.", "single", heroFields),
  section("ministry-intro", "Ministry page", "Who we are", "Mission and doctrine intro.", "single", [
    { key: "eyebrow", label: "Small line" },
    { key: "heading", label: "Heading", type: "textarea" },
    { key: "mission", label: "Mission", type: "textarea" },
    { key: "doctrine", label: "Doctrine", type: "textarea" },
  ]),
  section("ministry-identity", "Ministry page", "Identity facts", "Fact grid on the Ministry page.", "list", [
    { key: "label", label: "Label" },
    { key: "value", label: "Value" },
  ], "Fact"),
  section("ministry-words", "Ministry page", "Daily words", "Scriptures rotated by day on the Ministry page.", "list", [
    { key: "quote", label: "Quote", type: "textarea" },
  ], "Word"),
  section("ministry-activities", "Ministry page", "What we do", "Activity cards on the Ministry page.", "list", [
    { key: "title", label: "Title" },
    { key: "image", label: "Image", type: "image" },
  ], "Activity"),
  section("ministry-leaders", "Ministry page", "Trustees, leaders & ministers", "Leader cards on the Ministry page.", "list", [
    { key: "role", label: "Role" },
    { key: "name", label: "Name" },
    { key: "image", label: "Photo", type: "image" },
  ], "Leader"),
  section("ministry-media", "Ministry page", "Media & resources", "Media cards on the Ministry page.", "list", [
    { key: "title", label: "Title" },
    { key: "text", label: "Description", type: "textarea" },
    { key: "image", label: "Image", type: "image" },
    { key: "link", label: "Link", type: "url" },
  ], "Media card"),
  section("ministry-actions", "Ministry page", "Get involved actions", "Links into the Connect form. Reason must match a Connect reason.", "list", [
    { key: "label", label: "Label" },
    { key: "reason", label: "Connect reason" },
  ], "Action"),
  section("connect-hero", "Connect page", "Page hero", "Top banner on Connect.", "single", heroFields),
  section("connect-intro", "Connect page", "Connect introduction", "Text beside the Connect form.", "single", [
    { key: "eyebrow", label: "Small line" },
    { key: "heading", label: "Heading", type: "textarea" },
    { key: "body", label: "Body", type: "textarea" },
    { key: "script", label: "Accent line" },
  ]),
  section("mobile-daily", "Mobile app", "Daily bread", "Daily scripture in the mobile app.", "single", [
    { key: "quote", label: "Quote", type: "textarea" },
    { key: "reference", label: "Reference" },
  ]),
  section("mobile-live", "Mobile app", "Live stream", "YouTube channel used for live services in the mobile app.", "single", [
    { key: "youtubeChannelId", label: "YouTube channel ID" },
  ]),

  section("site-identity", "Every page", "Header, navigation & footer labels", "Brand, menu and footer wording.", "single", copyFields(["brandName","tagline","aboutLabel","aboutUsLabel","aboutUsDesc","ministryLabel","ministryDesc","connectLabel","connectDesc","visitLabel","visitDesc","sermonsLabel","eventsLabel","giveLabel","givingLabel","mobileChurchHeading","mobileMoreHeading","footerVisit","footerExplore","footerContact","footerSocials","adminLabel","findUs","directions"])),
  section("home-copy", "Home page", "Section headings & labels", "Headings and labels between homepage sections.", "single", copyFields(["gatheringsEyebrow","gatheringsHeading","sermonsHeading","allSermons","listenNow","ministriesHeading","ministriesText","joinLabel","eventsEyebrow","eventsHeading","detailsLabel"])),
  section("about-copy", "About page", "Section headings & labels", "Journey, beliefs, marquee and testimonies wording.", "single", copyFields(["journeyEyebrow","beliefsEyebrow","beliefsHeading","marqueeWords","testimoniesEyebrow","testimoniesHeading"])),
  section("sermons-copy", "Sermons page", "Section headings & labels", "Featured, archive and sermon-page wording.", "single", copyFields(["playLabel","featuredLabel","archiveHeading","watchLabel","findMessage","keepListening","allSermons","backLabel"])),
  section("events-copy", "Events page", "Section headings & labels", "Featured event, marquee and event-card wording.", "single", copyFields(["featuredLabel","venueName","marqueeWords","heading","registerLabel","saveDateLabel"])),
  section("giving-copy", "Giving page", "Section headings & labels", "Giving form and impact-section wording.", "single", copyFields(["onlineHeading","frequencies","customAmount","directGift","impactHeading","otherWays","inPerson"])),
  section("visit-copy", "Plan a visit page", "Section headings & labels", "Visit-page headings, form and success wording.", "single", copyFields(["expectEyebrow","expectHeading","findUs","formHeading","success","question","questionLink"])),
  section("ministry-copy", "Ministry page", "Section headings, labels & image", "Ministry-page headings, marquee, buttons and get-involved image.", "single", [...copyFields(["wordEyebrow","wordLink","activitiesHeading","marqueeWords","leadersEyebrow","leadersHeading","membersText","mediaHeading","involvedEyebrow","involvedHeading","involvedText","connectLabel","donationLabel","visitLabel"]), { key: "involvedImage", label: "Get involved image", type: "image" }]),
  section("connect-copy", "Connect page", "Form success message", "Message shown after a request is sent.", "single", copyFields(["success"])),
  section("mobile-copy", "Mobile app", "App headings & labels", "Mobile app preview, auth and screen wording.", "single", copyFields(["previewEyebrow","previewHeading","previewText","authTitle","authText","nextService","dailyBread","latestMessage","gatheringsHeading","sermonsTitle","sermonsSub","liveTitle","liveSub","giveTitle","giveSub","profileTitle","profileSub","requestHeading","giveButton"])),
  section("cta", "Every page", "“Come as you are” banner", "Zoom banner above the footer.", "single", [
    { key: "script", label: "Accent line" },
    { key: "heading", label: "Heading", type: "textarea" },
    { key: "text", label: "Extra text", type: "textarea" },
    { key: "image", label: "Background image", type: "image" },
    { key: "button", label: "Button text" },
  ]),
  section("footer-contact", "Footer", "Visit & contact details", "Church name, address, email, phone and verse in the footer.", "single", [
    { key: "name", label: "Church name" },
    { key: "address", label: "Address", type: "textarea" },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    { key: "verse", label: "Footer verse", type: "textarea" },
  ]),
  section("footer-socials", "Footer", "Social media links", "Church pages linked in the footer.", "single", [
    { key: "facebook", label: "Facebook", type: "url" },
    { key: "instagram", label: "Instagram", type: "url" },
    { key: "youtube", label: "YouTube", type: "url" },
    { key: "x", label: "X", type: "url" },
  ]),
];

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
      <p className="mt-8 text-sm text-muted-foreground">Only approved admins can read these requests.</p>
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

type Data = Record<string, ContentValue>;
const blankItem = (section: Section): ContentRecord =>
  Object.fromEntries(section.fields.map((f) => [f.key, ""]));
const editorDefaults = (): Data =>
  Object.fromEntries(
    SECTIONS.map((s) => [
      s.id,
      s.kind === "list" ? [blankItem(s)] : structuredClone(s.initial),
    ]),
  );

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
  const { content } = useSiteContent();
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
    { label: "Sermons", value: sermonsFromContent(content["sermons-list"]).length, note: "In the sermon library", id: "sermons-list", tone: "bg-card text-foreground border border-border" },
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
  const [data, setData] = useState<Data>(editorDefaults);
  const [publishedIds, setPublishedIds] = useState<Set<string>>(new Set());
  const [loadingContent, setLoadingContent] = useState(true);
  const [contentError, setContentError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [active, setActive] = useState(OVERVIEW);
  const [saved, setSaved] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  useEffect(() => {
    const onUpload = (event: Event) => setUploading((count) => Math.max(0, count + Number((event as CustomEvent<number>).detail || 0)));
    window.addEventListener("dashboard-upload", onUpload);
    return () => window.removeEventListener("dashboard-upload", onUpload);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => {
    let cancelled = false;
    void fetchPublishedSiteContent(true)
      .then((published) => {
        if (cancelled) return;
        setPublishedIds(published.publishedIds);
        setData((current) => ({ ...current, ...published.content }));
      })
      .catch((err) => {
        if (!cancelled) {
          setContentError(
            err instanceof Error
              ? err.message
              : "Could not load published website content.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingContent(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const section = SECTIONS.find((s) => s.id === active) ?? SECTIONS[0];
  if (!section) return null;
  const pages = [...new Set(SECTIONS.map((s) => s.page))];
  const value = data[section.id] ?? section.initial;
  const isVisits = active === VISITS;
  const go = (id: string) => { setActive(id); setOpen(false); window.scrollTo({ top: 0 }); };
  const match = (t: string) => t.toLowerCase().includes(q.toLowerCase());

  const update = (v: ContentValue) => {
    setSaved(null);
    setData((d) => ({ ...d, [section.id]: v }));
  };
  const save = async () => {
    setSaving(true);
    setContentError(null);
    try {
      let content = value;
      if (section.kind === "list") {
        const items = (value as ContentRecord[]).filter((item) =>
          Object.values(item).some((field) => field.trim()),
        );
        if (items.length === 0) {
          throw new Error(
            "Add at least one item before publishing.",
          );
        }
        content = items;
        update(items);
      }
      await saveSiteContentSection(section.id, content);
      setPublishedIds((current) => new Set(current).add(section.id));
      setSaved(new Date().toLocaleTimeString());
    } catch (err) {
      setContentError(
        err instanceof Error
          ? err.message
          : "Could not publish this section.",
      );
    } finally {
      setSaving(false);
    }
  };
  const loadSamples = () => update(structuredClone(section.initial));
  const clearPublished = async () => {
    setSaving(true);
    setContentError(null);
    try {
      await deleteSiteContentSection(section.id);
      setPublishedIds((current) => {
        const next = new Set(current);
        next.delete(section.id);
        return next;
      });
      update(section.kind === "list" ? [blankItem(section)] : structuredClone(section.initial));
      setSaved(null);
    } catch (err) {
      setContentError(err instanceof Error ? err.message : "Could not clear published content.");
    } finally {
      setSaving(false);
    }
  };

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
          <p className="text-sm text-cream/80">Manage website content, images, requests and visit sign-ups.</p>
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
          <p className="mt-4 inline-flex rounded-full border border-border px-3 py-1 text-xs">
            {loadingContent
              ? "Loading published content…"
              : publishedIds.has(section.id)
                ? "Published"
                : section.kind === "list"
                  ? "Not published yet"
                  : "Not published yet"}
          </p>
          {contentError && <p className="mt-4 max-w-3xl rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{contentError}</p>}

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
            <p className="mb-3 text-sm text-muted-foreground">Map preview — publish to update the website.</p>
            <iframe title="Church location preview" src={mapLinks((value as Record<string, string>)["address"] ?? DEFAULT_LOCATION).embed} className="aspect-video w-full rounded-xl border border-border" />
          </div>}
          </div>

          <div className="sticky bottom-4 mt-6 flex flex-wrap items-center gap-4 rounded-2xl bg-ink px-5 py-4 text-cream shadow-lift">
            <button disabled={saving || loadingContent || uploading > 0} onClick={() => void save()} className="eyebrow rounded-full bg-gold px-8 py-3 text-cream hover:bg-gold-soft hover:text-ink disabled:opacity-60">{uploading > 0 ? "Uploading…" : saving ? "Publishing…" : "Publish to website"}</button>
            <button disabled={saving} onClick={loadSamples} className="eyebrow text-cream/70 hover:text-cream disabled:opacity-50">Load placeholder content</button>
            {publishedIds.has(section.id) && (
              <button disabled={saving} onClick={() => void clearPublished()} className="eyebrow text-cream/70 hover:text-cream disabled:opacity-50">Clear published content</button>
            )}
            <span className="text-sm text-cream/60">{saved ? `Published at ${saved} — refresh the website to see it.` : "Publishing updates this section on the website."}</span>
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
    window.dispatchEvent(new CustomEvent("dashboard-upload", { detail: 1 }));
    try {
      const path = `uploads/${uploadFolder}/${Date.now()}-${safeUploadFilename(file.name)}`;
      const url = await uploadImageToStorage(path, file);
      set(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not upload that image.");
    } finally {
      setBusy(false);
      window.dispatchEvent(new CustomEvent("dashboard-upload", { detail: -1 }));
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
        Uploads go to your Supabase <code>{SITE_IMAGES_BUCKET}</code> bucket. Publish the
        section afterwards so the website uses this image.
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
