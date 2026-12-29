import { REASONS } from "@/content/ministry";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, CalendarDays, ChevronRight, Church, ExternalLink, HandHeart, ImagePlus, Inbox, LayoutDashboard, Menu, MessagesSquare, PencilLine, PlayCircle, Plus, Search, ShieldCheck, Smartphone, Sparkles, Trash2, X } from "lucide-react";
import { churchLogo } from "@/content/photos";
import {
  DEFAULT_SITE_CONTENT,
  deleteSiteContentSection,
  fetchPublishedSiteContent,
  saveSiteContentSection,
  sermonsFromContent,
  useSiteContent,
  withoutEmDashes,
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
  getSupabaseClient,
  requireSupabaseClient,
  safeUploadFilename,
  uploadImageToStorage,
  uploadVideoToStorage,
} from "@/lib/supabase";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Content Dashboard | The New Jerusalem Deliverance Ministry" },
      { name: "description", content: "Manage the content of every page and section of the The New Jerusalem Deliverance Ministry website." },
      { property: "og:title", content: "Content Dashboard | The New Jerusalem Deliverance Ministry" },
      { property: "og:description", content: "Edit pages, sermons, events, giving and contact details." },
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

type Field = { key: string; label: string; help?: string; placeholder?: string; type?: "text" | "textarea" | "image" | "url" | "video" };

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
    <div className="mt-2 space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input value={v} onChange={(e) => set(e.target.value)} placeholder="Paste YouTube link, e.g. https://youtu.be/…" className={cls + " mt-0"} />
        <label className={`inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl bg-ink px-5 text-sm font-medium text-cream hover:bg-clay ${busy ? "pointer-events-none opacity-50" : "cursor-pointer"}`}>
          {busy ? "Uploading…" : "Upload video"}
          <input type="file" accept="video/mp4,video/webm,video/quicktime" className="hidden" disabled={busy} onChange={(e) => { const file=e.target.files?.[0]; e.target.value=""; if(file) void upload(file); }} />
        </label>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="aspect-video overflow-hidden rounded-2xl bg-ink">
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

const heroFields = (page: string): Field[] => [
  { key: "image", label: `${page} top banner photo`, help: `The large photo behind the heading at the top of the ${page} page.`, type: "image" },
  { key: "eyebrow", label: `${page} small line above the heading`, help: "The short line shown above the italic line and main heading.", placeholder: "For example: About us" },
  { key: "script", label: `${page} italic line`, help: "The italic line shown just above the main heading.", placeholder: "For example: our story" },
  { key: "title", label: `${page} main heading`, help: "The biggest words in the top banner.", type: "textarea", placeholder: "For example: Rooted in grace" },
];

type CopyField = [key: string, label: string, help: string, type?: Field["type"]];
const copyFields = (fields: CopyField[]): Field[] =>
  fields.map(([key, label, help, type]) => ({ key, label, help, type: type ?? "text" }));

const SECTIONS: Section[] = [
  section(LOCATION_SECTION, "Every page", "Church address and map", "This address is used for the map, Get directions button, footer and Plan a visit page.", "single", [
    { key: "address", label: "Church address shown on the website and map", help: "Write the full address exactly as visitors should see it. The map searches for this address.", type: "textarea", placeholder: "For example: The New Jerusalem City, Upogo, Checkpoint, Okene, Kogi State" },
  ]),
  section("home-hero", "Home page", "Homepage top photos", "These photos change one after another at the very top of the homepage. The first photo shows first.", "list", [
    { key: "image", label: "Homepage top photo", help: "Use a wide, clear photo. It fills the top of the homepage.", type: "image" },
    { key: "caption", label: "Short words shown on this photo", help: "Shown in italic near the bottom of this photo.", placeholder: "For example: Lift your voice" },
  ], "Homepage photo"),
  section("home-hero-text", "Home page", "Homepage welcome words and buttons", "These words and buttons appear over the photos at the top of the homepage.", "single", [
    { key: "eyebrow", label: "Small welcome line", help: "The small line above the church name.", placeholder: "For example: Welcome home" },
    { key: "headline", label: "Big homepage heading", help: "The largest words at the top of the homepage.", placeholder: "For example: New Jerusalem" },
    { key: "sub", label: "Sentence under the big heading", help: "A short welcome sentence under the church name.", type: "textarea" },
    { key: "cta", label: "First button words", help: "This button takes visitors to the Plan a visit page.", placeholder: "For example: Plan your visit" },
    { key: "secondaryCta", label: "Second button words", help: "This button takes visitors to the Sermons page.", placeholder: "For example: Watch online" },
  ]),
  section("home-welcome", "Home page", "Welcome message below the top photos", "This is the first message and photo section after the top of the homepage.", "single", [
    { key: "eyebrow", label: "Small line above the welcome heading", placeholder: "For example: Welcome home" },
    { key: "heading", label: "Welcome heading", type: "textarea" },
    { key: "body", label: "Welcome message", help: "The paragraph under the welcome heading.", type: "textarea" },
    { key: "linkText", label: "Link words under the welcome message", help: "This link opens the About page.", placeholder: "For example: Our story" },
    { key: "image", label: "Large welcome photo", type: "image" },
    { key: "secondaryImage", label: "Small photo beside the large welcome photo", type: "image" },
    { key: "script", label: "Italic words on the welcome photo", placeholder: "For example: since 2016" },
  ]),
  section("home-marquee", "Home page", "Moving words strip", "These words move across the homepage in a strip.", "single", [
    { key: "words", label: "Words in the moving strip", help: "Separate each word or short phrase with a comma.", type: "textarea", placeholder: "For example: Worship, Word, Wonder, Welcome" },
  ]),
  section("home-gatherings", "Home page", "Weekly service and meeting times", "These meetings appear on the homepage, Plan a visit page and mobile app. Keep them in the order visitors should see them.", "list", [
    { key: "day", label: "Day of this meeting", placeholder: "For example: Sunday" },
    { key: "name", label: "Name of this meeting", placeholder: "For example: Worship and Teachings" },
    { key: "time", label: "Time of this meeting", placeholder: "For example: 8:00 and 10:30 AM" },
    { key: "text", label: "Short description of this meeting", type: "textarea" },
    { key: "image", label: "Photo for this meeting", type: "image" },
  ], "Weekly meeting"),
  section("home-ministries", "Home page", "Ministry groups on the homepage", "Each item becomes a photo tile in the Life together section on the homepage.", "list", [
    { key: "name", label: "Ministry group name", placeholder: "For example: Youth Collective" },
    { key: "text", label: "Short sentence about this ministry group", help: "Shown under the group name on its photo tile.", type: "textarea" },
    { key: "image", label: "Photo for this ministry group", type: "image" },
  ], "Ministry group"),
  section("home-scripture", "Home page", "Large Bible verse on the homepage", "This verse appears over a large photo lower down the homepage.", "single", [
    { key: "quote", label: "Bible verse words", type: "textarea" },
    { key: "reference", label: "Bible book, chapter and verse", placeholder: "For example: Matthew 11:28" },
    { key: "image", label: "Photo behind this Bible verse", type: "image" },
  ]),
  section("about-hero", "About page", "About page top banner", "The photo and heading at the top of the About page.", "single", heroFields("About")),
  section("about-story", "About page", "Opening church story", "The first story words and photo after the top banner on the About page.", "single", [
    { key: "heading", label: "Main church story words", help: "The large story paragraph near the top of the About page.", type: "textarea" },
    { key: "body", label: "Extra story paragraph", help: "Optional. Shown under the main story words.", type: "textarea" },
    { key: "image", label: "Photo under the church story", type: "image" },
  ]),
  section("about-timeline", "About page", "Church history by year", "Each item is one year in the church journey on the About page.", "list", [
    { key: "year", label: "Year", placeholder: "For example: 2016" },
    { key: "text", label: "What happened in this year", type: "textarea" },
    { key: "image", label: "Photo for this year", type: "image" },
  ], "History year"),
  section("about-beliefs", "About page", "What we believe", "Each item is one belief shown in the sideways-moving section on the About page.", "list", [
    { key: "title", label: "Belief heading", placeholder: "For example: Scripture" },
    { key: "text", label: "Short explanation of this belief", type: "textarea" },
    { key: "image", label: "Photo for this belief", type: "image" },
  ], "Belief"),
  section("home-testimonies", "About page", "Member testimonies", "Each item is one person story in the Stories of grace section on the About page.", "list", [
    { key: "quote", label: "Person testimony words", type: "textarea" },
    { key: "name", label: "Person name", placeholder: "For example: Chioma A." },
    { key: "since", label: "Line under the person name", placeholder: "For example: Member since 2022" },
    { key: "image", label: "Photo for this testimony", type: "image" },
  ], "Testimony"),
  section("about-team", "About page", "Leadership team", "The first person is shown as the main leader. Add the other leaders after that person.", "list", [
    { key: "name", label: "Leader full name" },
    { key: "role", label: "Leader role in the church", placeholder: "For example: Lead pastor" },
    { key: "bio", label: "Short introduction about this leader", type: "textarea" },
    { key: "image", label: "Leader photo", type: "image" },
  ], "Leader"),
  section("sermons-hero", "Sermons page", "Sermons page top banner", "The photo and heading at the top of the Sermons page.", "single", heroFields("Sermons")),
  section("sermons-featured", "Sermons page", "Main sermon at the top", "Choose which sermon is shown first in the large featured area. Leave this blank to use the first sermon in the sermon list.", "single", [
    { key: "slug", label: "Website name of the featured sermon", help: "Use the sermon website name from the sermon list below. Most people can leave this blank.", placeholder: "Leave blank to feature the first sermon" },
  ]),
  section("sermons-list", "Sermons page", "Sermon library", "Add sermons in the order they should appear. The homepage shows the first three, and the mobile app uses this same list.", "list", [
    { key: "t", label: "Sermon title" },
    { key: "slug", label: "Sermon website name", help: "Optional. This becomes part of the sermon page web address. Leave blank and the website will make it from the title.", placeholder: "For example: the-weight-of-glory" },
    { key: "s", label: "Sermon series name", help: "The teaching series this sermon belongs to.", placeholder: "For example: Kingdom Life" },
    { key: "sp", label: "Speaker name" },
    { key: "d", label: "Sermon date", placeholder: "For example: Nov 30, 2026" },
    { key: "len", label: "Sermon length", placeholder: "For example: 42 min" },
    { key: "desc", label: "Short sermon description", help: "Shown on the sermon page under the title.", type: "textarea" },
    { key: "img", label: "Sermon cover photo", type: "image" },
    { key: "video", label: "Sermon video", help: "Paste a YouTube link, or upload an MP4, WebM or MOV video file.", type: "video" },
    { key: "facebook", label: "Facebook link for this sermon", help: "Optional. Shown under Find this message on.", type: "url" },
    { key: "instagram", label: "Instagram link for this sermon", help: "Optional. Shown under Find this message on.", type: "url" },
    { key: "youtube", label: "YouTube link for this sermon", help: "Optional. Shown under Find this message on.", type: "url" },
    { key: "x", label: "X link for this sermon", help: "Optional. Shown under Find this message on.", type: "url" },
  ], "Sermon"),
  section("events-hero", "Events page", "Events page top banner", "The photo and heading at the top of the Events page.", "single", heroFields("Events")),
  section("events-list", "Events page", "Upcoming church events", "The first event is shown in the large Featured gathering area. Every event also appears in Coming up next, and the homepage shows the first four.", "list", [
    { key: "title", label: "Event name" },
    { key: "date", label: "Event date", placeholder: "For example: Dec 24, 2026" },
    { key: "time", label: "Event start time", placeholder: "For example: 7:00 PM" },
    { key: "place", label: "Event venue or place", placeholder: "For example: Main Sanctuary" },
    { key: "text", label: "Short event description", type: "textarea" },
    { key: "image", label: "Event photo", type: "image" },
    { key: "link", label: "Registration link", help: "Optional. If you add a link, the event button opens it. If blank, the button says Save the date.", type: "url" },
  ], "Event"),
  section("giving-hero", "Giving page", "Giving page top banner", "The photo and heading at the top of the Giving page.", "single", heroFields("Giving")),
  section("giving-intro", "Giving page", "Why we give message", "The heading, message and Bible verse near the top of the Giving page.", "single", [
    { key: "eyebrow", label: "Small line above the giving heading", placeholder: "For example: Why we give" },
    { key: "heading", label: "Giving heading", type: "textarea" },
    { key: "body", label: "Giving message paragraph", type: "textarea" },
    { key: "quote", label: "Bible verse about giving", type: "textarea" },
    { key: "reference", label: "Bible book, chapter and verse", placeholder: "For example: 2 Corinthians 9:7" },
  ]),
  section("giving-options", "Giving page", "Giving amounts and purposes", "These choices appear in the Give online area and in the mobile app.", "single", [
    { key: "amounts", label: "Giving amount choices in naira", help: "Separate each amount with a comma. Do not add the naira sign.", type: "textarea", placeholder: "For example: 5000, 10000, 25000, 50000" },
    { key: "funds", label: "Giving purpose choices", help: "Separate each purpose with a comma.", type: "textarea", placeholder: "For example: Tithe and Offering, Building Fund, Missions" },
  ]),
  section("giving-bank", "Giving page", "Bank account for transfers", "These exact details are shown on the Giving page and in the mobile app. Check every digit before publishing.", "single", [
    { key: "bank", label: "Bank name", placeholder: "For example: GTBank" },
    { key: "accountName", label: "Account name exactly as the bank has it" },
    { key: "accountNumber", label: "Account number", help: "Type only the account number. Check it carefully before publishing." },
  ]),
  section("giving-impact", "Giving page", "Results of giving", "Each item is one number and photo showing what giving has helped the ministry do.", "list", [
    { key: "value", label: "Result number", placeholder: "For example: 214" },
    { key: "label", label: "Words under the result number", placeholder: "For example: new lives baptised" },
    { key: "image", label: "Photo for this result", type: "image" },
  ], "Giving result"),
  section("visit-hero", "Plan a visit page", "Plan a visit top banner", "The photo and heading at the top of the Plan a visit page.", "single", heroFields("Plan a visit")),
  section("visit-expect", "Plan a visit page", "What first-time visitors should expect", "Each item is one step, such as Arrive, Worship or Kids.", "list", [
    { key: "title", label: "Step heading", placeholder: "For example: Arrive" },
    { key: "text", label: "What happens in this step", type: "textarea" },
    { key: "image", label: "Photo for this step", type: "image" },
  ], "Visitor step"),
  section("ministry-hero", "Ministry page", "Ministry page top banner", "The photo and heading at the top of the Ministry page.", "single", heroFields("Ministry")),
  section("ministry-intro", "Ministry page", "Who we are, mission and doctrine", "The opening ministry message under the top banner.", "single", [
    { key: "eyebrow", label: "Small line above the ministry heading", placeholder: "For example: Who we are" },
    { key: "heading", label: "Ministry opening heading", type: "textarea" },
    { key: "mission", label: "Ministry mission words", help: "Shown after the words Our mission is on the Ministry page.", type: "textarea" },
    { key: "doctrine", label: "Ministry doctrine words", help: "Shown after the words Our doctrine is on the Ministry page.", type: "textarea" },
  ]),
  section("ministry-identity", "Ministry page", "Ministry identity facts", "Each item is one fact in the identity list on the Ministry page.", "list", [
    { key: "label", label: "Fact name", placeholder: "For example: Foundation and greeting" },
    { key: "value", label: "Fact details", type: "textarea" },
  ], "Identity fact"),
  section("ministry-words", "Ministry page", "Daily Bible words", "The Ministry page shows one of these Bible words each day.", "list", [
    { key: "quote", label: "Bible word and reference", help: "Include the Bible reference in the same box.", type: "textarea", placeholder: "For example: Behold, I make all things new. Revelation 21:5" },
  ], "Daily Bible word"),
  section("ministry-activities", "Ministry page", "What the ministry does", "Each item is one photo tile in the What we do section.", "list", [
    { key: "title", label: "Ministry work heading", placeholder: "For example: Healing and deliverance" },
    { key: "image", label: "Photo for this ministry work", type: "image" },
  ], "Ministry work"),
  section("ministry-leaders", "Ministry page", "Trustees, leaders and ministers", "Each item is one person card in The people who serve section.", "list", [
    { key: "role", label: "Person role", placeholder: "For example: Trustee" },
    { key: "name", label: "Person name" },
    { key: "image", label: "Person photo", type: "image" },
  ], "Ministry leader"),
  section("ministry-media", "Ministry page", "Media and resources", "Each item is one media card, such as books, music, videos or the mobile app.", "list", [
    { key: "title", label: "Media card heading", placeholder: "For example: Books by this ministry" },
    { key: "text", label: "Short media card description", type: "textarea" },
    { key: "image", label: "Media card photo", type: "image" },
    { key: "link", label: "Link opened when this card is tapped", help: "Optional. Leave blank if the card should not open anything.", type: "url" },
  ], "Media card"),
  section("ministry-actions", "Ministry page", "Get involved choices", "Each choice opens the Connect form with the matching reason already selected.", "list", [
    { key: "label", label: "Choice words shown to visitors", placeholder: "For example: I want to be baptized" },
    { key: "reason", label: "Connect form reason opened by this choice", help: "This must match one reason in the Connect form exactly, including spelling." },
  ], "Get involved choice"),
  section("connect-hero", "Connect page", "Connect page top banner", "The photo and heading at the top of the Connect page.", "single", heroFields("Connect")),
  section("connect-intro", "Connect page", "Words beside the Connect form", "This message appears beside the prayer, counselling and appointment form.", "single", [
    { key: "eyebrow", label: "Small line above the Connect heading", placeholder: "For example: One form, every need" },
    { key: "heading", label: "Connect heading", type: "textarea" },
    { key: "body", label: "Message explaining the Connect form", type: "textarea" },
    { key: "script", label: "Italic line under the Connect message", placeholder: "For example: Let love flow." },
  ]),
  section("mobile-daily", "Mobile app", "Daily Bible verse in the app", "This verse appears in the Daily bread area of the mobile app.", "single", [
    { key: "quote", label: "Daily Bible verse words", type: "textarea" },
    { key: "reference", label: "Bible book, chapter and verse", placeholder: "For example: 1 John 4:7" },
  ]),
  section("mobile-live", "Mobile app", "Live service video channel", "The mobile app uses this YouTube channel for live services.", "single", [
    { key: "youtubeChannelId", label: "YouTube channel ID", help: "This is the long channel code starting with UC, not the channel name or video link." },
  ]),
  section("site-identity", "Every page", "Church name, menus and footer headings", "These words appear in the top menu, mobile menu, map area and footer on every page.", "single", copyFields([
    ["brandName", "Church short name in the top menu", "Shown beside the logo at the top of every page."],
    ["tagline", "Small words under the church short name", "Shown under the church name beside the logo."],
    ["aboutLabel", "Top menu About button", "The desktop menu button that opens About us, The ministry, Connect and Plan a visit."],
    ["aboutUsLabel", "About us menu link", "Shown in the About menu, mobile menu and footer."],
    ["aboutUsDesc", "Sentence under About us in the desktop menu", "Explains what visitors will find on the About page.", "textarea"],
    ["ministryLabel", "The ministry menu link", "Shown in the About menu, mobile menu and footer."],
    ["ministryDesc", "Sentence under The ministry in the desktop menu", "Explains what visitors will find on the Ministry page.", "textarea"],
    ["connectLabel", "Connect menu link", "Shown in the About menu and mobile menu."],
    ["connectDesc", "Sentence under Connect in the desktop menu", "Explains the prayer, counselling and appointment form.", "textarea"],
    ["visitLabel", "Plan a visit menu link", "Shown in the About menu and mobile menu."],
    ["visitDesc", "Sentence under Plan a visit in the desktop menu", "Explains service times, address and directions.", "textarea"],
    ["sermonsLabel", "Sermons menu link", "Shown in the top menu, mobile menu and footer."],
    ["eventsLabel", "Events menu link", "Shown in the top menu, mobile menu and footer."],
    ["giveLabel", "Give button in the top menu", "The outlined button at the top right on desktop."],
    ["givingLabel", "Giving link in the mobile menu", "Shown in the mobile website menu."],
    ["mobileChurchHeading", "First heading in the mobile menu", "Shown above About us, The ministry, Connect and Plan a visit."],
    ["mobileMoreHeading", "Second heading in the mobile menu", "Shown above Sermons, Events and Giving."],
    ["footerVisit", "Footer visit heading", "Shown above the church name and address in the footer."],
    ["footerExplore", "Footer page links heading", "Shown above the page links in the footer."],
    ["footerContact", "Footer contact heading", "Shown above the email and phone number in the footer."],
    ["footerSocials", "Footer social media heading", "Shown above Facebook, Instagram, YouTube and X in the footer."],
    ["adminLabel", "Admin link in the footer", "The footer link that opens the admin sign-in page."],
    ["findUs", "Small line above the church address and map", "Shown in the Find us map area."],
    ["directions", "Get directions button words", "This button opens directions to the church address."],
  ])),
  section("home-copy", "Home page", "Homepage section headings and links", "These are the headings and link words between the homepage sections.", "single", copyFields([
    ["gatheringsEyebrow", "Small line above weekly meetings", "Shown above the Ways to gather heading."],
    ["gatheringsHeading", "Weekly meetings heading", "The heading above Sunday, Wednesday and Friday meetings.", "textarea"],
    ["sermonsHeading", "Recent sermons heading", "The heading above the first three sermons on the homepage.", "textarea"],
    ["allSermons", "All sermons link", "This link opens the full Sermons page."],
    ["listenNow", "Words on each homepage sermon photo", "Shown when a visitor points at a sermon photo."],
    ["ministriesHeading", "Ministry groups heading", "The heading above the ministry photo tiles.", "textarea"],
    ["ministriesText", "Sentence beside the ministry groups heading", "A short invitation to join a ministry group.", "textarea"],
    ["joinLabel", "Join words on ministry photos", "Shown when a visitor points at a ministry photo."],
    ["eventsEyebrow", "Small line above homepage events", "Shown above the Gather with us heading."],
    ["eventsHeading", "Homepage events heading", "The heading above upcoming events on the homepage.", "textarea"],
    ["detailsLabel", "Event details words", "Shown beside homepage events on larger screens."],
  ])),
  section("about-copy", "About page", "About page section headings", "These headings appear above the church journey, beliefs, moving words and testimonies.", "single", copyFields([
    ["journeyEyebrow", "Small line above church history", "Shown above the years in the church journey."],
    ["beliefsEyebrow", "Small line above what we believe", "Shown above the beliefs heading."],
    ["beliefsHeading", "What we believe heading", "The heading above the belief cards.", "textarea"],
    ["marqueeWords", "Moving words on the About page", "Separate each word or short phrase with a comma.", "textarea"],
    ["testimoniesEyebrow", "Small line above testimonies", "Shown above the Stories of grace heading."],
    ["testimoniesHeading", "Testimonies heading", "The heading above member testimonies.", "textarea"],
  ])),
  section("sermons-copy", "Sermons page", "Sermon page headings and buttons", "These words appear on the Sermons page and each sermon page.", "single", copyFields([
    ["playLabel", "Play button on the featured sermon", "Shown on the large featured sermon photo."],
    ["featuredLabel", "Featured sermon label", "Shown beside the featured sermon series name."],
    ["archiveHeading", "All sermons heading", "The heading above the full sermon list.", "textarea"],
    ["watchLabel", "Watch words on sermon cards", "Shown with the sermon length on each sermon card."],
    ["findMessage", "Heading above sermon social links", "Shown above Facebook, Instagram, YouTube and X links on a sermon page."],
    ["keepListening", "More sermons heading", "Shown above other sermons at the bottom of a sermon page."],
    ["allSermons", "Back to all sermons link", "Shown at the top of each sermon page."],
    ["backLabel", "Back button when a sermon is not found", "Shown if someone opens a sermon link that no longer exists."],
  ])),
  section("events-copy", "Events page", "Events page headings and buttons", "These words appear around the featured event and Coming up next list.", "single", copyFields([
    ["featuredLabel", "Featured event heading", "Shown above the large featured event."],
    ["venueName", "Church name beside the featured event date", "Shown at the top right of the featured event area."],
    ["marqueeWords", "Moving words on the Events page", "Separate each word or short phrase with a comma.", "textarea"],
    ["heading", "Upcoming events heading", "The heading above the event list.", "textarea"],
    ["registerLabel", "Event registration button", "Shown when an event has a registration link."],
    ["saveDateLabel", "Event button when there is no registration link", "Shown when the registration link box is blank."],
  ])),
  section("giving-copy", "Giving page", "Giving form headings and choices", "These words appear in the Give online area and below it.", "single", copyFields([
    ["onlineHeading", "Give online heading", "The italic heading above the giving choices."],
    ["frequencies", "How often giving choices", "Separate each choice with a comma.", "textarea"],
    ["customAmount", "Words above the custom amount box", "Shown where visitors type their own amount."],
    ["directGift", "Words above giving purpose choices", "Shown where visitors choose what their gift supports."],
    ["impactHeading", "Results of giving heading", "The heading above the result numbers and photos.", "textarea"],
    ["otherWays", "Other ways to give heading", "Shown above bank transfer and in-person giving details.", "textarea"],
    ["inPerson", "Sentence after the bank account details", "Shown after the bank name and account number.", "textarea"],
  ])),
  section("visit-copy", "Plan a visit page", "Plan a visit headings and form words", "These words appear around the visitor steps, map and visit form.", "single", copyFields([
    ["expectEyebrow", "Small line above visitor steps", "Shown above the What to expect heading."],
    ["expectHeading", "Visitor steps heading", "The heading above Arrive, Worship, Kids and other steps.", "textarea"],
    ["findUs", "Small line above the visit map", "Shown above the church address and map."],
    ["formHeading", "Visit form heading", "Shown above the name, email and guests form."],
    ["success", "Message after the visit form is sent", "Shown after a visitor successfully tells the church they are coming.", "textarea"],
    ["question", "Question line under the visit form", "Shown above the Get to know us link."],
    ["questionLink", "Link under the visit form", "This link opens the About page."],
  ])),
  section("ministry-copy", "Ministry page", "Ministry page headings, buttons and photo", "These words and the photo appear around the daily word, activities, leaders, media and Get involved sections.", "single", [...copyFields([
    ["wordEyebrow", "Small line above the daily Bible word", "Shown above the Bible word for today."],
    ["wordLink", "Link under the daily Bible word", "This link opens the Connect form for personal prayer."],
    ["activitiesHeading", "What we do heading", "The heading above ministry activity photos.", "textarea"],
    ["marqueeWords", "Moving words on the Ministry page", "Separate each word or short phrase with a comma.", "textarea"],
    ["leadersEyebrow", "Small line above ministry leaders", "Shown above The people who serve heading."],
    ["leadersHeading", "Ministry leaders heading", "The heading above trustee, leader and minister cards.", "textarea"],
    ["membersText", "Sentence under ministry leaders", "Shown below the leader cards.", "textarea"],
    ["mediaHeading", "Media and resources heading", "The heading above media cards.", "textarea"],
    ["involvedEyebrow", "Small line above Get involved", "Shown above the Get involved heading."],
    ["involvedHeading", "Get involved heading", "The large heading above the Connect choices.", "textarea"],
    ["involvedText", "Sentence under the Get involved heading", "Explains how visitors can reach the ministry.", "textarea"],
    ["connectLabel", "Small Connect label on each choice", "Shown above each Get involved choice."],
    ["donationLabel", "Donation button words", "This button opens the Giving page."],
    ["visitLabel", "Visit button words", "This button opens the Plan a visit page."],
  ]), { key: "involvedImage", label: "Photo beside Get involved choices", help: "Shown on larger screens beside the Get involved message.", type: "image" }]),
  section("connect-copy", "Connect page", "Message after the Connect form is sent", "Visitors see this message after their prayer, counselling or appointment request is sent.", "single", copyFields([
    ["success", "Thank you message after sending the form", "Shown in place of the Connect form after a successful submission.", "textarea"],
  ])),
  section("mobile-copy", "Mobile app", "Mobile app headings and labels", "These words appear on the app preview page and inside the mobile app screens.", "single", copyFields([
    ["previewEyebrow", "Small line on the app preview page", "Shown above the app preview heading."],
    ["previewHeading", "App preview heading", "The large heading beside the phone preview.", "textarea"],
    ["previewText", "Sentence under the app preview heading", "Explains what people can do in the app.", "textarea"],
    ["authTitle", "App welcome heading", "Shown on the first app sign-in screen."],
    ["authText", "Sentence under the app welcome heading", "Shown on the first app sign-in screen.", "textarea"],
    ["nextService", "Next service label in the app", "Shown above the next weekly meeting."],
    ["dailyBread", "Daily Bible verse label in the app", "Shown above the daily verse."],
    ["latestMessage", "Latest sermon label in the app", "Shown above the newest sermon."],
    ["gatheringsHeading", "Weekly meetings heading in the app", "Shown above weekly meetings on the live screen."],
    ["sermonsTitle", "Sermons screen heading in the app", "The main heading on the app Sermons screen."],
    ["sermonsSub", "Sentence under the app Sermons heading", "The smaller line under Sermons."],
    ["liveTitle", "Live service screen heading in the app", "The main heading on the app Live screen."],
    ["liveSub", "Sentence under the app Live heading", "The smaller line under Live service."],
    ["giveTitle", "Giving screen heading in the app", "The main heading on the app Giving screen."],
    ["giveSub", "Sentence under the app Giving heading", "The smaller line under Giving."],
    ["profileTitle", "Profile screen heading in the app", "The main heading on the app Profile screen."],
    ["profileSub", "Sentence under the app Profile heading", "The smaller line under Profile."],
    ["requestHeading", "Send a request heading in the app", "Shown above the request form on the Profile screen."],
    ["giveButton", "Give button words in the app", "Shown before the selected amount on the giving button."],
  ])),
  section("cta", "Every page", "Come as you are banner", "This large banner appears above the footer and grows as visitors scroll.", "single", [
    { key: "script", label: "Italic line in the banner", placeholder: "For example: Come as you are" },
    { key: "heading", label: "Main banner heading", type: "textarea" },
    { key: "text", label: "Extra sentence in the banner", help: "Optional. Shown under the main heading.", type: "textarea" },
    { key: "image", label: "Banner background photo", type: "image" },
    { key: "button", label: "Banner button words", help: "This button opens the Plan a visit page.", placeholder: "For example: Plan a visit" },
  ]),
  section("footer-contact", "Footer", "Footer church and contact details", "These details appear at the bottom of every website page. The address shown there comes from Church address and map.", "single", [
    { key: "name", label: "Full church name in the footer", help: "Shown in the Visit area and copyright line." },
    { key: "address", label: "Saved footer address", help: "The footer now uses Church address and map, so update that section for the address visitors see.", type: "textarea" },
    { key: "email", label: "Church email in the footer" },
    { key: "phone", label: "Church phone number in the footer" },
    { key: "verse", label: "Bible verse in the footer", type: "textarea" },
  ]),
  section("footer-socials", "Footer", "Church social media links", "Paste the full link to each church page. Leave a box blank to hide that social link.", "single", [
    { key: "facebook", label: "Church Facebook page link", type: "url", placeholder: "https://facebook.com/your-church-page" },
    { key: "instagram", label: "Church Instagram page link", type: "url", placeholder: "https://instagram.com/your-church-page" },
    { key: "youtube", label: "Church YouTube channel link", type: "url", placeholder: "https://youtube.com/@your-church-channel" },
    { key: "x", label: "Church X page link", type: "url", placeholder: "https://x.com/your-church-page" },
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
    <main className="mx-auto w-full max-w-4xl px-5 pb-28 pt-8 md:px-10 md:pb-16 md:pt-12">
      <p className="eyebrow text-clay">Responses</p>
      <h1 className="mt-2 font-display text-4xl">Requests & messages</h1>
      <p className="mt-2 text-muted-foreground">Everything sent through the Connect page and mobile app, baptism, counselling, prayer, minister visits, appointments, pillars, work, emergencies and suggestions.</p>
      <div className="mt-8 flex max-w-3xl flex-wrap gap-2">
        {["All", ...REASONS].map((r) => (
          <button key={r} onClick={() => setF(r)} className={`rounded-full border px-3 py-1 text-sm ${f === r ? "border-ink bg-ink text-cream" : "border-border"}`}>
            {withoutEmDashes(r)} {r === "All" ? list.length : list.filter((x) => x.reason === r).length}
          </button>
        ))}
      </div>
      {error && <div className="mt-6 max-w-3xl rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error} <button onClick={() => void load()} className="underline">Try again</button></div>}
      <div className="mt-6 space-y-4">
        {loading && <p className="py-10 text-center text-muted-foreground">Loading requests…</p>}
        {!loading && shown.length === 0 && <p className="py-10 text-center text-muted-foreground">Nothing here yet.</p>}
        {shown.map((r) => (
          <article key={r.id} className="rounded-[24px] border border-border/70 bg-white p-5 shadow-[0_18px_45px_-38px_rgba(23,32,68,0.55)]">
            <div className="flex flex-wrap items-center gap-3">
              <span className={`rounded-full px-3 py-1 text-xs ${r.reason.startsWith("Emergency") ? "bg-gold text-cream" : "bg-secondary"}`}>{withoutEmDashes(r.reason)}</span>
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
          </article>
        ))}
      </div>
      <p className="mt-8 text-sm text-muted-foreground">Only approved admins can read these requests.</p>
    </main>
  );
}

function VisitRequests() {
  const [list, setList] = useState<VisitRequest[]>([]);
  const [q, setQ] = useState("");
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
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
    <main className="mx-auto w-full max-w-4xl px-5 pb-28 pt-8 md:px-10 md:pb-16 md:pt-12">
      <p className="eyebrow text-clay">Responses</p>
      <h1 className="mt-2 font-display text-4xl">Plan a visit sign-ups</h1>
      <p className="mt-2 text-muted-foreground">People who filled the “Let us know you're coming” form on the Plan a visit page.</p>
      <div className="mt-8 grid grid-cols-2 gap-3">
        <div className="rounded-3xl border border-border/70 bg-white p-5 shadow-[0_18px_45px_-38px_rgba(23,32,68,0.55)]"><p className="eyebrow text-muted-foreground">Sign-ups</p><p className="mt-1 font-display text-3xl">{list.length}</p></div>
        <div className="rounded-3xl border border-border/70 bg-white p-5 shadow-[0_18px_45px_-38px_rgba(23,32,68,0.55)]"><p className="eyebrow text-muted-foreground">Total guests</p><p className="mt-1 font-display text-3xl">{guests}</p></div>
      </div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email" className="mt-8 min-h-12 w-full rounded-xl border border-input bg-white px-4 text-base outline-none focus:border-clay focus:ring-3 focus:ring-clay/15" />
      {error && <div className="mt-6 max-w-3xl rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error} <button onClick={() => void load()} className="underline">Try again</button></div>}
      <div className="mt-6 space-y-4">
        {loading && <p className="py-10 text-center text-muted-foreground">Loading sign-ups…</p>}
        {!loading && shown.length === 0 && <p className="py-10 text-center text-muted-foreground">No sign-ups yet. They'll appear here when someone fills the form.</p>}
        {shown.map((v) => (
          <article key={v.id} className="rounded-[24px] border border-border/70 bg-white p-5 shadow-[0_18px_45px_-38px_rgba(23,32,68,0.55)]">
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
          </article>
        ))}
      </div>
      <p className="mt-8 text-sm text-muted-foreground">Only approved admins can read these sign-ups.</p>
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
    <main className="mx-auto w-full max-w-4xl px-5 pb-28 pt-8 md:px-10 md:pb-16 md:pt-12">
      <p className="eyebrow text-clay">Responses</p>
      <h1 className="mt-2 font-display text-4xl">Admin requests</h1>
      <p className="mt-2 text-muted-foreground">
        People who created an account and asked for admin access. Accept only people who should be allowed to edit the website.
      </p>
      <div className="mt-8 grid grid-cols-2 gap-3">
        <div className="rounded-3xl border border-border/70 bg-white p-5 shadow-[0_18px_45px_-38px_rgba(23,32,68,0.55)]">
          <p className="eyebrow text-muted-foreground">Waiting</p>
          <p className="mt-1 font-display text-3xl">{pending}</p>
        </div>
        <div className="rounded-3xl border border-border/70 bg-white p-5 shadow-[0_18px_45px_-38px_rgba(23,32,68,0.55)]">
          <p className="eyebrow text-muted-foreground">Accepted</p>
          <p className="mt-1 font-display text-3xl">{accepted}</p>
        </div>
      </div>
      {error && (
        <p className="mt-6 max-w-3xl rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="mt-8 space-y-4">
        {loading && <p className="text-muted-foreground">Loading requests…</p>}
        {!loading && requests.length === 0 && (
          <p className="py-10 text-center text-muted-foreground">
            No admin requests yet.
          </p>
        )}
        {requests.map((request) => (
          <div
            key={request.user_id}
            className="flex flex-wrap items-start gap-4 rounded-[24px] border border-border/70 bg-white p-5 shadow-[0_18px_45px_-38px_rgba(23,32,68,0.55)]"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink font-display text-xl italic text-cream">
              {(request.full_name || request.email)[0]?.toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-2xl">{request.full_name || "Unnamed admin"}</p>
              <p className="text-sm text-muted-foreground">
                {request.email} · {new Date(request.created_at).toLocaleDateString()}
              </p>
              {request.reason && <p className="mt-2 text-sm">{withoutEmDashes(request.reason)}</p>}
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
        supabase.from("admin_requests").select("user_id", { count: "exact", head: true }).eq("status", "pending"),
      ]);
      setCounts({ visits: visits.count ?? 0, reqs: reqs.count ?? 0, admins: admins.count ?? 0 });
    });
  }, []);
  const stats = [
    { label: "Visit sign-ups", value: counts.visits, note: "People planning to come", id: VISITS, icon: CalendarDays, tone: "bg-clay/12 text-clay" },
    { label: "Requests", value: counts.reqs, note: "Prayer and messages", id: REQS, icon: MessagesSquare, tone: "bg-gold/18 text-gold" },
    { label: "Admin requests", value: counts.admins, note: "Waiting for approval", id: ADMINS, icon: ShieldCheck, tone: "bg-ink/8 text-ink" },
    { label: "Sermons", value: sermonsFromContent(content["sermons-list"]).length, note: "In the library", id: "sermons-list", icon: PlayCircle, tone: "bg-emerald-700/10 text-emerald-700" },
  ];
  const quick = [
    { label: "Add sermon", id: "sermons-list", icon: PlayCircle },
    { label: "Add event", id: "events-list", icon: CalendarDays },
    { label: "Homepage", id: "home-hero", icon: Church },
    { label: "Giving", id: "giving-bank", icon: HandHeart },
  ];
  const pages = [...new Set(SECTIONS.map((section) => section.page))];
  const pageIcon = (page: string) => page.includes("Mobile") ? Smartphone : page.includes("Giving") ? HandHeart : page.includes("Sermons") ? PlayCircle : page.includes("Events") ? CalendarDays : Church;
  const hour = new Date().getHours();
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-32 pt-5 sm:px-6 md:px-10 md:pb-16 md:pt-10">
      <section className="grain relative overflow-hidden rounded-[28px] bg-ink px-6 py-8 text-cream shadow-lift md:px-10 md:py-12">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-gold/25 blur-3xl" />
        <div className="absolute -bottom-24 right-24 h-56 w-56 rounded-full bg-clay/35 blur-3xl" />
        <img src={churchLogo} alt="" className="pointer-events-none absolute -right-8 top-1/2 hidden h-56 w-56 -translate-y-1/2 opacity-15 sm:block" />
        <div className="relative max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-cream/10 px-3 py-1.5 text-xs font-medium text-gold-soft"><Sparkles className="h-3.5 w-3.5" />{hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"}</p>
          <h1 className="mt-5 font-display text-4xl leading-[1.05] md:text-6xl">I love you, with the love of Christ.</h1>
          <p className="mt-4 max-w-xl leading-relaxed text-cream/72">Check new responses, update a page, or add fresh content. Every editor explains where its words and photos appear.</p>
          <div className="mt-7 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {quick.map((item) => { const Icon = item.icon; return (
              <button key={item.id} onClick={() => go(item.id)} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-cream px-4 text-sm font-semibold text-ink transition-transform hover:-translate-y-0.5">
                <Icon className="h-4 w-4 text-clay" />{item.label}
              </button>
            ); })}
          </div>
        </div>
      </section>

      <section aria-label="Website activity" className="mt-5 grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        {stats.map((stat) => { const Icon = stat.icon; return (
          <button key={stat.label} onClick={() => go(stat.id)} className="group rounded-3xl border border-border/70 bg-white p-5 text-left shadow-[0_18px_45px_-32px_rgba(23,32,68,0.45)] transition-transform hover:-translate-y-1 md:p-6">
            <span className="flex items-start justify-between gap-3">
              <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${stat.tone}`}><Icon className="h-5 w-5" /></span>
              <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
            </span>
            <span className="mt-5 block font-display text-4xl leading-none md:text-5xl">{stat.value}</span>
            <span className="mt-2 block text-sm font-semibold">{stat.label}</span>
            <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{stat.note}</span>
          </button>
        ); })}
      </section>

      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow text-clay">Website content</p>
            <h2 className="mt-2 font-display text-3xl md:text-4xl">What do you want to edit?</h2>
          </div>
          <p className="text-sm text-muted-foreground">Choose a page, then a section.</p>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {pages.map((page) => {
            const list = SECTIONS.filter((section) => section.page === page);
            const Icon = pageIcon(page);
            return (
              <section key={page} className="overflow-hidden rounded-[26px] border border-border/70 bg-white shadow-[0_18px_45px_-36px_rgba(23,32,68,0.5)]">
                <header className="flex items-center gap-3 border-b border-border/70 px-5 py-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-muted text-clay"><Icon className="h-5 w-5" /></span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-display text-xl italic">{page}</h3>
                    <p className="text-xs text-muted-foreground">{list.length} {list.length === 1 ? "section" : "sections"} to edit</p>
                  </div>
                </header>
                <div className="divide-y divide-border/70 px-5">
                  {list.map((section) => (
                    <button key={section.id} onClick={() => go(section.id)} className="group flex min-h-16 w-full items-center gap-3 py-3 text-left">
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-semibold">{section.title}</span>
                        <span className="mt-0.5 line-clamp-1 block text-sm text-muted-foreground">{section.hint}</span>
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:bg-clay group-hover:text-cream"><ChevronRight className="h-4 w-4" /></span>
                    </button>
                  ))}
                </div>
              </section>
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
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onUpload = (event: Event) => setUploading((count) => Math.max(0, count + Number((event as CustomEvent<number>).detail || 0)));
    window.addEventListener("dashboard-upload", onUpload);
    return () => window.removeEventListener("dashboard-upload", onUpload);
  }, []);

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const body = document.body;
    const previous = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      htmlOverscroll: html.style.overscrollBehavior,
      bodyOverscroll: body.style.overscrollBehavior,
    };
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    body.style.overscrollBehavior = "none";
    return () => {
      html.style.overflow = previous.htmlOverflow;
      body.style.overflow = previous.bodyOverflow;
      html.style.overscrollBehavior = previous.htmlOverscroll;
      body.style.overscrollBehavior = previous.bodyOverscroll;
    };
  }, [open]);

  useEffect(() => {
    if (!accountOpen) return;
    const close = (event: PointerEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) setAccountOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAccountOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [accountOpen]);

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
      className={`group relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${active === id ? "bg-cream text-ink" : "text-cream/70 hover:bg-cream/8 hover:text-cream"}`}>
      <span className={`h-5 w-1 shrink-0 rounded-full transition-colors ${active === id ? "bg-clay" : "bg-transparent group-hover:bg-cream/25"}`} />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {sub && <span className="shrink-0 rounded-full bg-gold/90 px-2 py-0.5 text-[10px] text-cream">{sub}</span>}
    </button>
  );
  const crumb = active === OVERVIEW ? "Overview" : active === ADMINS ? "Admin requests" : active === REQS ? "Requests & messages" : isVisits ? "Plan a visit sign-ups" : section.title;
  const group = active === OVERVIEW ? "Dashboard" : isVisits || active === REQS || active === ADMINS ? "Responses" : section.page;

  return (
    <div className="min-h-dvh overflow-x-clip bg-[linear-gradient(180deg,#f7f3ec_0%,#fbfaf7_42%,#f4f1ea_100%)] text-foreground lg:grid lg:grid-cols-[300px_minmax(0,1fr)]">
      {open && <div onClick={() => setOpen(false)} className="fixed inset-0 z-30 touch-none bg-ink/60 backdrop-blur-sm lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex h-dvh max-h-dvh w-[min(310px,88vw)] flex-col rounded-r-[28px] bg-[linear-gradient(180deg,#172044_0%,#111936_58%,#2a1d2e_100%)] text-cream shadow-lift lg:rounded-none transition-transform duration-300 ease-out lg:sticky lg:top-0 lg:h-screen lg:max-h-none lg:w-[290px] lg:translate-x-0 ${open ? "translate-x-0" : "invisible -translate-x-full lg:visible"}`}>
        <div className="flex items-center gap-3 px-5 py-5">
          <img src={churchLogo} alt="" className="h-11 w-11 shrink-0 rounded-xl bg-cream p-1 object-contain" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-xl italic">New Jerusalem</p>
            <p className="eyebrow text-[9px] text-gold-soft">Admin dashboard</p>
          </div>
          <button onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-full p-1.5 text-cream/70 hover:text-cream lg:hidden"><X className="h-6 w-6" /></button>
        </div>
        <div className="px-4 pb-3">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cream/45" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search what you want to edit" aria-label="Search what you want to edit"
              className="min-h-12 w-full rounded-xl border border-cream/12 bg-cream/6 py-3 pl-10 pr-3 text-base text-cream outline-hidden placeholder:text-cream/45 focus:border-gold/70" />
          </label>
        </div>
        <nav className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-3 py-3">
          <div className="space-y-1">
            {navBtn(OVERVIEW, "Overview")}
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
        <div className="border-t border-cream/12 px-5 py-4">
          <Link to="/" className="flex min-h-11 items-center justify-between gap-3 text-sm font-medium text-cream/85 hover:text-cream">
            View website <ExternalLink className="h-4 w-4 text-gold-soft" />
          </Link>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex min-h-16 items-center gap-3 border-b border-border/70 bg-white/88 px-4 py-3 backdrop-blur-xl md:px-10">
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-white text-ink lg:hidden"><Menu className="h-5 w-5" /></button>
          <div className="min-w-0 flex-1">
            <p className="eyebrow truncate text-[10px] text-clay">{group}</p>
            <p className="truncate font-display text-xl italic text-ink">{crumb}</p>
          </div>
          <div ref={accountRef} className="relative flex shrink-0 items-center gap-3">
            <span className="hidden max-w-52 text-right text-xs leading-tight text-muted-foreground sm:block">Signed in as<br /><span className="block truncate font-medium text-ink">{adminEmail ?? "Church admin"}</span></span>
            <button
              type="button"
              aria-label="Account menu"
              aria-expanded={accountOpen}
              aria-haspopup="menu"
              onClick={() => setAccountOpen((value) => !value)}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-ink font-display text-lg italic text-cream ring-2 ring-gold/50 sm:pointer-events-none"
            >
              {(adminEmail ?? "A")[0]?.toUpperCase()}
            </button>
            {accountOpen && (
              <div role="menu" className="absolute right-0 top-full z-30 mt-3 w-56 rounded-2xl border border-cream/15 bg-ink p-3 shadow-lift sm:hidden">
                <p className="truncate px-2 pb-3 text-sm text-cream/75">{adminEmail ?? "Church admin"}</p>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => void signOut().then(() => { window.location.href = "/admin"; })}
                  className="eyebrow w-full rounded-full border border-cream/20 px-4 py-2.5 text-cream/85 hover:border-gold hover:text-cream"
                >
                  Sign out
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => void signOut().then(() => { window.location.href = "/admin"; })}
              className="eyebrow hidden min-h-11 rounded-full border border-border bg-white px-4 py-2 text-ink hover:border-clay sm:block"
            >
              Sign out
            </button>
          </div>
        </header>
        {active === OVERVIEW ? <Overview go={go} /> : active === ADMINS ? <AdminRequests /> : active === REQS ? <Requests /> : isVisits ? <VisitRequests /> : <main className="mx-auto w-full max-w-4xl px-4 pb-44 pt-6 sm:px-6 md:px-10 md:pb-20 md:pt-12">
          <p className="eyebrow text-clay">{section.page}</p>
          <h1 className="mt-2 font-display text-4xl leading-tight md:text-5xl">{section.title}</h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">{section.hint}</p>
          <p className="mt-5 inline-flex items-center gap-2 text-sm text-muted-foreground">
            <span className={`h-2 w-2 rounded-full ${publishedIds.has(section.id) ? "bg-emerald-600" : "bg-gold"}`} />
            {loadingContent ? "Loading the current website content" : publishedIds.has(section.id) ? "This section is published on the website" : "This section has not been published yet"}
          </p>
          {contentError && <p className="mt-5 border-l-2 border-destructive bg-destructive/5 px-4 py-3 text-sm text-destructive">{contentError}</p>}

          <div className="mt-8 rounded-[28px] border border-border/70 bg-white p-5 shadow-[0_22px_55px_-40px_rgba(23,32,68,0.55)] sm:p-7 md:p-9">
            {section.kind === "single" ? (
              <Fields fields={section.fields} value={value as Record<string, string>} onChange={update} uploadFolder={section.id} />
            ) : (
              <div className="space-y-5">
                {(value as Record<string, string>[]).map((item, i, arr) => (
                  <section key={i} className="rounded-[24px] border border-border/70 bg-background/70 p-4 sm:p-6">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                      <h2 className="flex items-center gap-3 font-display text-2xl italic">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-ink text-sm not-italic text-cream">{i + 1}</span>
                        {section.itemLabel}
                      </h2>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <button aria-label={`Move ${section.itemLabel} ${i + 1} up`} disabled={i === 0} onClick={() => { const a = [...arr]; const current = a[i]; const previous = a[i - 1]; if (!current || !previous) return; a[i - 1] = current; a[i] = previous; update(a); }} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted hover:text-foreground disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                        <button aria-label={`Move ${section.itemLabel} ${i + 1} down`} disabled={i === arr.length - 1} onClick={() => { const a = [...arr]; const current = a[i]; const next = a[i + 1]; if (!current || !next) return; a[i + 1] = current; a[i] = next; update(a); }} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted hover:text-foreground disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
                        <button onClick={() => update(arr.filter((_, j) => j !== i))} className="ml-1 inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-destructive hover:bg-destructive/5"><Trash2 className="h-4 w-4" />Remove</button>
                      </div>
                    </div>
                    <Fields fields={section.fields} value={item} onChange={(v) => update(arr.map((x, j) => (j === i ? v : x)))} uploadFolder={section.id} />
                  </section>
                ))}
                <button onClick={() => update([...(value as Record<string, string>[]), Object.fromEntries(section.fields.map((f) => [f.key, ""]))])}
                  className="flex min-h-16 w-full items-center justify-center gap-2 rounded-[24px] border border-dashed border-clay/40 bg-clay/5 py-4 font-semibold text-clay hover:bg-clay/10">
                  <Plus className="h-5 w-5" /> Add another {section.itemLabel?.toLowerCase()}
                </button>
              </div>
            )}
          </div>

          {section.id === LOCATION_SECTION && <div className="mt-10">
            <h2 className="font-display text-2xl italic">Map preview</h2>
            <p className="mb-4 mt-1 text-sm text-muted-foreground">Check that the pin is in the right place before publishing.</p>
            <iframe title="Church location preview" src={mapLinks((value as Record<string, string>)["address"] ?? DEFAULT_LOCATION).embed} className="aspect-[4/3] w-full rounded-2xl border border-border sm:aspect-video" />
          </div>}

          <div className="fixed inset-x-3 bottom-[92px] z-20 rounded-[24px] border border-white/70 bg-white/94 px-3 py-3 shadow-[0_20px_55px_-24px_rgba(23,32,68,0.55)] backdrop-blur-xl md:sticky md:inset-x-auto md:bottom-5 md:mt-6 md:bg-ink md:px-5 md:py-4 md:text-cream">
            <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3">
              <button disabled={saving || loadingContent || uploading > 0} onClick={() => void save()} className="min-h-12 flex-1 rounded-xl bg-clay px-6 font-medium text-cream hover:bg-ink disabled:opacity-60 sm:flex-none md:bg-gold md:text-ink md:hover:bg-gold-soft">{uploading > 0 ? "Uploading photo or video" : saving ? "Publishing" : "Publish to website"}</button>
              {publishedIds.has(section.id) && (
                <button disabled={saving} onClick={() => void clearPublished()} className="min-h-12 rounded-xl px-3 text-sm text-muted-foreground hover:text-destructive disabled:opacity-50 md:text-cream/70 md:hover:text-cream">Clear published content</button>
              )}
              {saved && <span className="w-full text-sm text-muted-foreground md:w-auto md:text-cream/65">Published at {saved}. Refresh the website to see it.</span>}
            </div>
          </div>
        </main>}
        <nav aria-label="Dashboard" className="fixed inset-x-3 bottom-3 z-30 grid h-[68px] grid-cols-4 rounded-[24px] border border-white/70 bg-white/94 p-1.5 shadow-[0_20px_55px_-24px_rgba(23,32,68,0.55)] backdrop-blur-xl lg:hidden">
          <button onClick={() => go(OVERVIEW)} className={`flex flex-col items-center justify-center gap-1 rounded-[18px] text-[11px] ${active === OVERVIEW ? "bg-ink font-semibold text-cream" : "text-muted-foreground"}`}><LayoutDashboard className="h-5 w-5" />Overview</button>
          <button onClick={() => go(REQS)} className={`flex flex-col items-center justify-center gap-1 rounded-[18px] text-[11px] ${active === REQS || isVisits || active === ADMINS ? "bg-ink font-semibold text-cream" : "text-muted-foreground"}`}><Inbox className="h-5 w-5" />Responses</button>
          <button onClick={() => setOpen(true)} className={`flex flex-col items-center justify-center gap-1 rounded-[18px] text-[11px] ${active !== OVERVIEW && active !== REQS && !isVisits && active !== ADMINS ? "bg-ink font-semibold text-cream" : "text-muted-foreground"}`}><PencilLine className="h-5 w-5" />Edit site</button>
          <button onClick={() => setOpen(true)} className="flex flex-col items-center justify-center gap-1 rounded-[18px] text-[11px] text-muted-foreground"><Menu className="h-5 w-5" />Menu</button>
        </nav>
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
    <div className="mt-2">
      <div className="relative aspect-[16/10] min-h-56 overflow-hidden rounded-2xl bg-muted sm:min-h-72">
        {preview ? (
          <img src={preview} alt="Selected website photo preview" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-muted-foreground">
            <ImagePlus className="h-10 w-10" />
            <p className="max-w-xs text-sm leading-relaxed">No photo selected yet. Upload a clear photo to see it here.</p>
          </div>
        )}
        <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center gap-2 sm:inset-x-4 sm:bottom-4">
          <label
            className={`inline-flex min-h-12 items-center gap-2 rounded-xl bg-ink/92 px-5 font-medium text-cream shadow-lift backdrop-blur hover:bg-clay ${busy ? "pointer-events-none opacity-60" : "cursor-pointer"}`}
          >
            <ImagePlus className="h-5 w-5" />
            {busy ? "Uploading photo" : preview ? "Change photo" : "Upload photo"}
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
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white/92 px-4 font-medium text-destructive shadow-lift backdrop-blur hover:bg-white"
            >
              <Trash2 className="h-4 w-4" /> Remove
            </button>
          )}
        </div>
      </div>
      <label className="mt-4 block">
        <span className="text-sm font-medium">Or paste an image link</span>
        <input
          value={value.startsWith("data:") ? "Uploaded image" : value}
          onChange={(event) => set(event.target.value)}
          placeholder="Paste an image link"
          className={cls}
        />
      </label>
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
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
    "mt-2 min-h-12 w-full rounded-xl border border-input bg-background/70 px-4 py-3 text-base outline-hidden transition-colors placeholder:text-muted-foreground/70 focus:border-clay focus:ring-3 focus:ring-clay/15";
  return (
    <div className="grid gap-x-6 gap-y-7 sm:grid-cols-2">
      {fields.map((f) => {
        const v = value[f.key] ?? "";
        const set = (x: string) => onChange({ ...value, [f.key]: x });
        const wide = f.type === "textarea" || f.type === "image" || f.type === "video";
        return (
          <div key={f.key} className={wide ? "sm:col-span-2" : ""}>
            <div>
              <span className="block text-[15px] font-semibold leading-snug text-ink">{f.label}</span>
              {f.help && <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{f.help}</span>}
              {f.type === "textarea" ? (
                <textarea
                  rows={4}
                  value={v}
                  onChange={(e) => set(e.target.value)}
                  placeholder={f.placeholder}
                  className={cls + " leading-relaxed"}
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
                  placeholder={f.placeholder}
                  className={cls}
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
