import { useEffect, useState } from "react";

import { DEFAULT_LOCATION, LOCATION_SECTION } from "@/content/location-constants";
import { identity } from "@/content/ministry";
import {
  baptism,
  candle,
  choir,
  fellowship,
  hero1,
  hero2,
  hero3,
  pastor,
  study,
  worship,
  youth,
} from "@/content/photos";
import { sermons, type Sermon } from "@/content/sermons";
import { getSupabaseClient, requireSupabaseClient } from "@/lib/supabase";

export type ContentRecord = Record<string, string>;
export type ContentValue = ContentRecord | ContentRecord[];
export type SiteContent = Record<string, ContentValue>;

const hero = (image: string, eyebrow: string, script: string, title: string): ContentRecord => ({
  image,
  eyebrow,
  script,
  title,
});

/**
 * Fallback content shown only until an admin publishes that section from the
 * dashboard. Once a row exists in public.site_content, the published value
 * replaces this fallback completely (lists are never merged with samples).
 */
export const DEFAULT_SITE_CONTENT: SiteContent = {
  [LOCATION_SECTION]: { address: DEFAULT_LOCATION },
  "home-hero": [
    { image: hero1, caption: "Lift your voice" },
    { image: hero2, caption: "Rest in His light" },
    { image: hero3, caption: "Belong to a family" },
  ],
  "home-hero-text": {
    eyebrow: "Welcome home",
    headline: "New Jerusalem",
    sub: "A church in Upogo, Okene, Kogi State where weary souls find rest, faith finds roots, and every story is welcome.",
    cta: "Plan your visit",
    secondaryCta: "Watch online",
  },
  "home-welcome": {
    eyebrow: "Welcome home",
    heading: "We are a people being made whole by grace.",
    body: "Since November 3rd, 2016, the City of Truth has stood on one foundation, love. God Himself is our founder and overseer. Whether you're searching, returning or rooted, there is room here.",
    linkText: "Our story",
    image: pastor,
    secondaryImage: candle,
    script: "since 2016",
  },
  "home-marquee": { words: "Worship, Word, Wonder, Welcome" },
  "home-gatherings": [
    {
      day: "Sunday",
      name: "Worship & Teachings",
      time: "8:00 & 10:30 AM",
      text: "Heartfelt worship and a message from God's word for the whole family, with kids church in both services.",
      image: worship,
    },
    {
      day: "Wednesday",
      name: "Bible Study & Prayers",
      time: "6:30 PM",
      text: "An evening around open Bibles, honest questions, careful teaching and time to pray for one another.",
      image: study,
    },
    {
      day: "Friday",
      name: "Fellowship & Care",
      time: "6:00 PM",
      text: "Shared meals, laughter and real friendship. A night to be known, cared for and to care for others.",
      image: fellowship,
    },
  ],
  "home-ministries": [
    { name: "Worship & Arts", text: "", image: choir },
    { name: "Youth Collective", text: "", image: youth },
    { name: "New Life", text: "", image: baptism },
    { name: "Prayer", text: "", image: candle },
    { name: "Community Groups", text: "", image: hero3 },
  ],
  "home-scripture": {
    quote: "Come to me, all you who are weary and burdened, and I will give you rest.",
    reference: "Matthew 11:28",
    image: hero2,
  },
  "about-hero": hero(hero2, "About us", "our story", "Rooted in grace"),
  "about-story": {
    heading: "We began as twelve friends and a borrowed living room. Today we are a family of thousands, still gathering around the same simple hope.",
    body: "",
    image: pastor,
  },
  "about-timeline": [
    { year: "1991", text: "Twelve friends begin praying in a living room in Surulere.", image: choir },
    { year: "2003", text: "Our first building opens its doors on Covenant Avenue.", image: youth },
    { year: "2014", text: "New Jerusalem Youth and the city outreach programme launch.", image: baptism },
    { year: "2026", text: "Over 3,000 people call New Jerusalem home each week.", image: hero3 },
  ],
  "about-beliefs": [
    {
      title: "Scripture",
      text: "The Bible is God's living word, trustworthy, true and our guide for all of life.",
      image: candle,
    },
    {
      title: "Grace",
      text: "We are saved not by effort but by the unearned love of Jesus Christ.",
      image: baptism,
    },
    {
      title: "Community",
      text: "Faith grows best around tables, in homes, and in shared lives.",
      image: choir,
    },
    {
      title: "Mission",
      text: "We are sent into our city to serve, heal and love our neighbours.",
      image: youth,
    },
  ],
  "home-testimonies": [
    {
      quote: "I walked in grieving and unsure of God. Two years later I lead a prayer table every Wednesday.",
      name: "Chioma A.",
      since: "Member since 2022",
      image: baptism,
    },
    {
      quote: "My family found more than a church, we found aunties, uncles and friends for our children.",
      name: "Kunle & Bisi O.",
      since: "Members since 2018",
      image: hero3,
    },
    {
      quote: "Friday fellowship pulled me out of a lonely season. I finally feel known here.",
      name: "Emeka N.",
      since: "Member since 2024",
      image: youth,
    },
  ],
  "about-team": [
    {
      name: "Daniel Okafor",
      role: "Lead pastor",
      bio: "Daniel has served New Jerusalem for eighteen years. A teacher at heart, he loves long walks, slow coffee and helping people discover that the gospel is truly good news.",
      image: pastor,
    },
  ],
  "sermons-hero": hero(hero1, "Sermons", "hear the word", "Messages of hope"),
  "sermons-featured": { slug: sermons[0]?.slug ?? "" },
  "sermons-list": sermons.map((s) => ({
    slug: s.slug,
    t: s.t,
    s: s.s,
    sp: s.sp,
    d: s.d,
    len: s.len,
    desc: s.desc,
    img: s.img,
    ratio: s.ratio,
    video: s.video,
    facebook: s.socials.facebook,
    instagram: s.socials.instagram,
    youtube: s.socials.youtube,
    x: s.socials.x,
  })),
  "events-hero": hero(hero1, "Events", "gather with us", "Seasons together"),
  "events-list": [
    {
      title: "Harvest Thanksgiving",
      date: "Nov 02, 2026",
      time: "10:30 AM",
      place: "Main Sanctuary",
      text: "A morning of gratitude, choir and a shared feast for the whole family.",
      image: hero3,
      link: "",
    },
    {
      title: "Youth Night: Ignite",
      date: "Nov 14, 2026",
      time: "6:00 PM",
      place: "The Loft",
      text: "Live worship, honest conversations and far too much pizza.",
      image: youth,
      link: "",
    },
    {
      title: "Women of Grace Retreat",
      date: "Dec 06, 2026",
      time: "",
      place: "Lekki Lagoon House",
      text: "Two days of rest, prayer and friendship by the water.",
      image: baptism,
      link: "",
    },
    {
      title: "Carols by Candlelight",
      date: "Dec 24, 2026",
      time: "7:00 PM",
      place: "Main Sanctuary",
      text: "Our most beloved night, carols, candles and the Christmas story.",
      image: candle,
      link: "",
    },
  ],
  "giving-hero": hero(candle, "Giving", "cheerful hearts", "Generosity changes everything"),
  "giving-intro": {
    eyebrow: "Why we give",
    heading: "Not because we have to, because we get to.",
    body: "Every gift feeds families, mentors young people, supports missionaries and keeps our doors open to anyone who needs a place to belong.",
    quote: "Each of you should give what you have decided in your heart to give.",
    reference: "2 Cor 9:7",
  },
  "giving-options": {
    amounts: "5000, 10000, 25000, 50000",
    funds: "Tithe & Offering, City Outreach, Building Fund, Missions",
  },
  "giving-bank": {
    bank: "GTBank",
    accountName: "The New Jerusalem Deliverance Ministry",
    accountNumber: "0123456789",
  },
  "giving-impact": [
    { value: "12,400", label: "meals shared", image: hero3 },
    { value: "214", label: "new lives baptised", image: baptism },
    { value: "860", label: "young people mentored", image: youth },
  ],
  "visit-hero": hero(hero3, "Plan a visit", "we saved you a seat", "Your first Sunday"),
  "visit-expect": [
    {
      title: "Arrive",
      text: "Parking opens 30 minutes early. Our welcome team will meet you at the gate and walk you in.",
      image: worship,
    },
    {
      title: "Worship",
      text: "About 90 minutes of songs, prayer and a message from the Bible. Come dressed however you're comfortable.",
      image: fellowship,
    },
    {
      title: "Kids",
      text: "Safe, joyful classes for ages 0–12 during the 10:30 service, led by trained volunteers.",
      image: youth,
    },
  ],
  "ministry-hero": hero(
    hero2,
    "The ministry",
    "the city of truth",
    "The New Jerusalem Deliverance Ministry",
  ),
  "ministry-intro": {
    eyebrow: "Who we are",
    heading: "Founded on love, overseen by God.",
    mission:
      "to teach the word of God, save all souls, heal and deliver, and prepare a people for the new earth.",
    doctrine:
      "one God, the truth of His word, salvation through Christ, and love as the law that binds us.",
  },
  "ministry-identity": identity.map(([label, value]) => ({ label, value })),
  "ministry-words": [
    { quote: "“Behold, I make all things new.” Revelation 21:5" },
    { quote: "“Ye shall know the truth, and the truth shall make you free.” John 8:32" },
    { quote: "“Let all that you do be done in love.” 1 Corinthians 16:14" },
    { quote: "“The Lord is my light and my salvation.” Psalm 27:1" },
  ],
  "ministry-activities": [
    { title: "The new earth creation", image: worship },
    { title: "Teaching of God", image: study },
    { title: "Saving all souls", image: fellowship },
    { title: "Healing & deliverance", image: candle },
  ],
  "ministry-leaders": [
    { role: "Trustee", name: "Name to be added", image: pastor },
    { role: "Leader", name: "Name to be added", image: youth },
    { role: "Minister", name: "Name to be added", image: choir },
    { role: "Instruments", name: "Our musicians & choir", image: worship },
  ],
  "ministry-media": [
    {
      title: "Photos & videos of Father's mighty acts",
      text: "Healings, deliverances and testimonies captured in our gatherings.",
      image: hero1,
      link: "",
    },
    {
      title: "Books by this ministry",
      text: "Teachings on love, truth and the new earth.",
      image: study,
      link: "",
    },
    { title: "Music & movies", text: "Songs and films from the City of Truth.", image: choir, link: "" },
    {
      title: "Our mobile application",
      text: "Coming soon, sermons, the daily word and prayer on your phone.",
      image: youth,
      link: "",
    },
  ],
  "ministry-actions": [
    { label: "I want to be baptized", reason: "Baptism" },
    { label: "Counselling & personal prayer", reason: "Counselling" },
    { label: "Request a minister's visitation", reason: "Request a minister's visitation" },
    { label: "Book an appointment", reason: "Book an appointment" },
    { label: "Become one of the pillars", reason: "Become one of the pillars" },
    { label: "Work with the ministry", reason: "Work with the ministry" },
    { label: "Receive the Mark of Life", reason: "Receive the Mark of Life" },
    { label: "Emergency need of our help", reason: "Emergency — need help now" },
  ],
  "connect-hero": hero(candle, "Connect", "we are here for you", "Speak with us now"),
  "connect-intro": {
    eyebrow: "One form, every need",
    heading: "Tell us how we can stand with you.",
    body: "Whether you want to be baptized, need counselling or prayer, want a minister to visit, or need help urgently, choose a reason and a minister will reach out.",
    script: "Let love flow.",
  },
  "mobile-daily": {
    quote: "Beloved, let us love one another: for love is of God.",
    reference: "1 John 4:7",
  },
  "mobile-live": { youtubeChannelId: "UC_x5XG1OV2P6uZZ5FSM9Ttw" },
  cta: {
    script: "Come as you are",
    heading: "There is a seat saved for you this Sunday.",
    text: "",
    image: hero1,
    button: "Plan a visit",
  },

  "site-identity": {
    brandName: "New Jerusalem", tagline: "City of Truth", aboutLabel: "About",
    aboutUsLabel: "About us", aboutUsDesc: "Our story, what we believe, and the people behind the vision.",
    ministryLabel: "The ministry", ministryDesc: "Doctrine, leadership, books, music and the work we do.",
    connectLabel: "Connect", connectDesc: "Baptism, counselling, prayer, visits and appointments.",
    visitLabel: "Plan a visit", visitDesc: "Service times, the address and how to reach us.",
    sermonsLabel: "Sermons", eventsLabel: "Events", giveLabel: "Give", givingLabel: "Giving",
    mobileChurchHeading: "The church", mobileMoreHeading: "More",
    footerVisit: "Visit", footerExplore: "Explore", footerContact: "Contact", footerSocials: "Socials", adminLabel: "Admin",
    findUs: "Find us", directions: "Get directions",
  },
  "home-copy": {
    gatheringsEyebrow: "Every week", gatheringsHeading: "Ways to gather",
    sermonsHeading: "Recent messages", allSermons: "All sermons", listenNow: "Listen now",
    ministriesHeading: "Life together", ministriesText: "Ministries for every season of life, find the people you'll grow with.",
    joinLabel: "Join", eventsEyebrow: "What's ahead", eventsHeading: "Gather with us", detailsLabel: "Details",
  },
  "about-copy": {
    journeyEyebrow: "The journey", beliefsEyebrow: "Our convictions", beliefsHeading: "What we believe",
    marqueeWords: "Faith, Hope, Love", testimoniesEyebrow: "Testimonies", testimoniesHeading: "Stories of grace",
  },
  "sermons-copy": {
    playLabel: "Play", featuredLabel: "Featured", archiveHeading: "The archive", watchLabel: "Watch",
    findMessage: "Find this message on", keepListening: "Keep listening", allSermons: "All sermons", backLabel: "Back to sermons",
  },
  "events-copy": {
    featuredLabel: "Featured gathering", venueName: "New Jerusalem", marqueeWords: "Celebrate, Serve, Gather",
    heading: "Coming up next", registerLabel: "Register", saveDateLabel: "Save the date",
  },
  "giving-copy": {
    onlineHeading: "Give online", frequencies: "Once, Weekly, Monthly", customAmount: "Custom amount",
    directGift: "Direct my gift to", impactHeading: "This year, together", otherWays: "Other ways to give",
    inPerson: "or give in person any Sunday.",
  },
  "visit-copy": {
    expectEyebrow: "What to expect", expectHeading: "No pressure, no performance, just a warm welcome.",
    findUs: "Find us", formHeading: "Let us know you're coming",
    success: "Thank you, we can't wait to meet you this Sunday.", question: "Have a question first?", questionLink: "Get to know us",
  },
  "ministry-copy": {
    wordEyebrow: "Word of God for you today", wordLink: "Get a word for you today", activitiesHeading: "What we do",
    marqueeWords: "Love, Truth, Healing, Deliverance, Let love flow",
    leadersEyebrow: "Trustees, leaders & ministers", leadersHeading: "The people who serve",
    membersText: "Members: a growing family across Okene and beyond, every member is a living stone in the City of Truth.",
    mediaHeading: "Media & resources", involvedEyebrow: "Get involved",
    involvedHeading: "The fountain of the water of life is here.",
    involvedText: "Help the feeble, as we were taught. Choose how you'd like to reach us.",
    connectLabel: "Connect", donationLabel: "Make a donation", visitLabel: "I want to visit the church",
    involvedImage: hero1,
  },
  "connect-copy": { success: "Thank you. I love you… with the love of Christ. We'll be in touch soon." },
  "mobile-copy": {
    previewEyebrow: "Mobile app", previewHeading: "City of Truth, in your pocket.",
    previewText: "Watch live services, sermons, give and send prayer requests.",
    authTitle: "City of Truth", authText: "I love you… with the love of Christ.",
    nextService: "Next service", dailyBread: "Daily bread", latestMessage: "Latest message",
    gatheringsHeading: "Weekly gatherings", sermonsTitle: "Sermons", sermonsSub: "Watch & listen",
    liveTitle: "Live service", liveSub: "Streaming from YouTube", giveTitle: "Giving", giveSub: "Sow into the mission",
    profileTitle: "Profile", profileSub: "Your details", requestHeading: "Send a request", giveButton: "Give",
  },
  "footer-contact": {
    name: "The New Jerusalem Deliverance Ministry",
    address: DEFAULT_LOCATION,
    email: "hello@newjerusalem.church",
    phone: "+234 800 000 0000",
    verse: "The Lord is my shepherd; I shall not want.",
  },
  "footer-socials": {
    facebook: "https://facebook.com",
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
    x: "https://x.com",
  },
};

export interface PublishedSiteContent {
  content: SiteContent;
  publishedIds: Set<string>;
}

let publishedPromise: Promise<PublishedSiteContent> | undefined;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function withoutEmDashes(value: string): string {
  return value.replace(/\s+—\s+/g, ", ").replace(/—/g, "-");
}

function cleanRecord(value: unknown): ContentRecord | null {
  if (!isRecord(value)) return null;
  const out: ContentRecord = {};
  for (const [key, item] of Object.entries(value)) {
    if (typeof item === "string") out[key] = key === "reason" ? item : withoutEmDashes(item);
    else if (typeof item === "number" || typeof item === "boolean") out[key] = String(item);
  }
  return out;
}

export function normalizeContentValue(value: unknown): ContentValue | null {
  if (Array.isArray(value)) {
    return value.map(cleanRecord).filter((item): item is ContentRecord => item !== null);
  }
  return cleanRecord(value);
}

export async function fetchPublishedSiteContent(
  force = false,
): Promise<PublishedSiteContent> {
  if (force) publishedPromise = undefined;
  publishedPromise ??= (async () => {
    const supabase = await getSupabaseClient();
    if (!supabase) return { content: {}, publishedIds: new Set<string>() };
    const { data, error } = await supabase
      .from("site_content")
      .select("section_id,content");
    if (error) {
      if (force) throw new Error(error.message);
      return { content: {}, publishedIds: new Set<string>() };
    }

    const content: SiteContent = {};
    const publishedIds = new Set<string>();
    for (const row of data ?? []) {
      const sectionId = String(row.section_id ?? "");
      const value = normalizeContentValue(row.content);
      if (!sectionId || value === null) continue;
      // An empty published list means the admin deliberately cleared it;
      // keep the fallback visible instead of leaving a blank public section.
      if (Array.isArray(value) && value.length === 0) continue;
      content[sectionId] = value;
      publishedIds.add(sectionId);
    }
    return { content, publishedIds };
  })();
  return publishedPromise;
}

export function mergeSiteContent(published: SiteContent): SiteContent {
  return { ...structuredClone(DEFAULT_SITE_CONTENT), ...published };
}

export function useSiteContent() {
  const [published, setPublished] = useState<PublishedSiteContent>({
    content: {},
    publishedIds: new Set(),
  });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetchPublishedSiteContent().then((value) => {
      if (cancelled) return;
      setPublished(value);
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return {
    content: mergeSiteContent(published.content),
    publishedIds: published.publishedIds,
    loaded,
  };
}

export function asRecord(value: ContentValue | undefined): ContentRecord {
  return value && !Array.isArray(value) ? value : {};
}

export function asList(value: ContentValue | undefined): ContentRecord[] {
  return Array.isArray(value) ? value : [];
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function youtubeId(value: string): string {
  const match = value.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  if (match?.[1]) return match[1];
  return /^[\w-]{11}$/.test(value.trim()) ? value.trim() : "";
}

const sermonRatios = [
  "aspect-[4/5]",
  "aspect-[3/4]",
  "aspect-[16/10]",
  "aspect-square",
  "aspect-[2/3]",
  "aspect-[4/3]",
];

export function sermonsFromContent(value: ContentValue | undefined): Sermon[] {
  const seen = new Set<string>();
  return asList(value)
    .filter((item) => item["t"]?.trim())
    .map((item, index) => {
      const title = item["t"]?.trim() ?? "";
      let slug = slugify(item["slug"] || title) || `sermon-${index + 1}`;
      if (seen.has(slug)) slug = `${slug}-${index + 1}`;
      seen.add(slug);
      const rawVideo = item["video"]?.trim() ?? "";
      const yt = youtubeId(rawVideo);
      const video = yt || rawVideo;
      return {
        slug,
        t: title,
        s: item["s"]?.trim() || "Sermon",
        sp: item["sp"]?.trim() || "",
        d: item["d"]?.trim() || "",
        len: item["len"]?.trim() || "",
        img: item["img"]?.trim() || "/images/image-placeholder.svg",
        ratio: item["ratio"]?.trim() || sermonRatios[index % sermonRatios.length]!,
        desc: item["desc"]?.trim() || "",
        video,
        socials: {
          facebook: item["facebook"]?.trim() || "",
          instagram: item["instagram"]?.trim() || "",
          youtube:
            item["youtube"]?.trim() || (video && !/^https?:\/\//i.test(video) ? `https://youtube.com/watch?v=${video}` : ""),
          x: item["x"]?.trim() || "",
        },
      };
    });
}

export async function saveSiteContentSection(
  sectionId: string,
  content: ContentValue,
): Promise<void> {
  const supabase = await requireSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { error } = await supabase.from("site_content").upsert(
    {
      section_id: sectionId,
      content,
      updated_by: user?.id ?? null,
    },
    { onConflict: "section_id" },
  );
  if (error) throw new Error(error.message);
  publishedPromise = undefined;
}

export async function deleteSiteContentSection(sectionId: string): Promise<void> {
  const supabase = await requireSupabaseClient();
  const { error } = await supabase
    .from("site_content")
    .delete()
    .eq("section_id", sectionId);
  if (error) throw new Error(error.message);
  publishedPromise = undefined;
}
