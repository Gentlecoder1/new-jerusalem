import { siteImageUrl } from "@/lib/supabase";

/**
 * Every public website image is a named Supabase Storage slot.
 *
 * The file itself lives at `site-images/slots/<slot-key>` in the church's own
 * Supabase project. Dashboard content sections can publish replacement image URLs;
 * because the slot path never changes, every page that uses the slot picks up
 * the new image without a code change.
 */
export const SITE_IMAGE_SLOTS = [
  {
    key: "church-logo",
    label: "Church logo",
    usedFor: "Header, dashboard and other places the ministry logo appears.",
    alt: "The New Jerusalem Deliverance Ministry logo",
  },
  {
    key: "hero-1",
    label: "Homepage hero 1",
    usedFor: "First full-screen homepage image and the “Come as you are” banner.",
    alt: "Communion service at The New Jerusalem Deliverance Ministry",
  },
  {
    key: "hero-2",
    label: "Homepage hero 2",
    usedFor: "Second homepage hero image, About page and sermon artwork.",
    alt: "The church baptistry at night",
  },
  {
    key: "hero-3",
    label: "Homepage hero 3",
    usedFor: "Third homepage hero image, Events, Giving and Plan a visit.",
    alt: "The sanctuary pavilion",
  },
  {
    key: "pastor",
    label: "Pastor portrait",
    usedFor: "Homepage and About page leadership sections.",
    alt: "Pastor portrait",
  },
  {
    key: "choir",
    label: "Ministers / choir",
    usedFor: "Worship, ministry and sermon sections.",
    alt: "Ministers in robes",
  },
  {
    key: "candle",
    label: "Prayer",
    usedFor: "Prayer, beliefs, giving and sermon sections.",
    alt: "A child kneeling in prayer",
  },
  {
    key: "youth",
    label: "Youth",
    usedFor: "Youth ministry, events and visit sections.",
    alt: "A child praising by the pool",
  },
  {
    key: "baptism",
    label: "Baptism",
    usedFor: "Baptism and new-life sections across the site.",
    alt: "The church baptistry",
  },
  {
    key: "worship",
    label: "Worship / preaching",
    usedFor: "Sunday gathering, ministry and admin sign-in background.",
    alt: "Pastor preaching",
  },
  {
    key: "study",
    label: "Bible study",
    usedFor: "Wednesday gathering and ministry sections.",
    alt: "A minister at the pulpit",
  },
  {
    key: "fellowship",
    label: "Fellowship",
    usedFor: "Friday gathering, visit and mobile-app sections.",
    alt: "Church members in fellowship",
  },
] as const;

export type SiteImageSlotKey = (typeof SITE_IMAGE_SLOTS)[number]["key"];

export const churchLogo = siteImageUrl("church-logo");
export const hero1 = siteImageUrl("hero-1");
export const hero2 = siteImageUrl("hero-2");
export const hero3 = siteImageUrl("hero-3");
export const pastor = siteImageUrl("pastor");
export const choir = siteImageUrl("choir");
export const candle = siteImageUrl("candle");
export const youth = siteImageUrl("youth");
export const baptism = siteImageUrl("baptism");
export const worship = siteImageUrl("worship");
export const study = siteImageUrl("study");
export const fellowship = siteImageUrl("fellowship");
