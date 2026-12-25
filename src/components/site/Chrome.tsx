import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useChurchLocation } from "@/content/location";
import { churchLogo } from "@/content/photos";
import { asRecord, useSiteContent } from "@/content/site-content";

const aboutItems = [
  {
    to: "/about",
    label: "About us",
    desc: "Our story, what we believe, and the people behind the vision.",
  },
  {
    to: "/ministry",
    label: "The ministry",
    desc: "Doctrine, leadership, books, music and the work we do.",
  },
  {
    to: "/connect",
    label: "Connect",
    desc: "Baptism, counselling, prayer, visits and appointments.",
  },
  {
    to: "/visit",
    label: "Plan a visit",
    desc: "Service times, the address and how to reach us.",
  },
] as const;

const mainLinks = [
  { to: "/sermons", label: "Sermons" },
  { to: "/events", label: "Events" },
] as const;

const aboutPaths = ["/about", "/ministry", "/connect", "/visit"];

const footerLinks = [
  { to: "/about", label: "About us" },
  { to: "/ministry", label: "The ministry" },
  ...mainLinks,
] as const;

export function Nav() {
  const { content } = useSiteContent();
  const identity = asRecord(content["site-identity"]);
  const aboutItemsLive = aboutItems.map((item) => ({ ...item, label: identity[item.to === "/about" ? "aboutUsLabel" : item.to === "/ministry" ? "ministryLabel" : item.to === "/connect" ? "connectLabel" : "visitLabel"] ?? item.label, desc: identity[item.to === "/about" ? "aboutUsDesc" : item.to === "/ministry" ? "ministryDesc" : item.to === "/connect" ? "connectDesc" : "visitDesc"] ?? item.desc }));
  const mainLinksLive = mainLinks.map((item) => ({ ...item, label: identity[item.to === "/sermons" ? "sermonsLabel" : "eventsLabel"] ?? item.label }));
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const timer = useRef(0);
  const path = useRouterState({ select: (s) => s.location.pathname });

  const show = () => {
    window.clearTimeout(timer.current);
    setOpen(true);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), 180);
  };

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!menu) return;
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
  }, [menu]);

  useEffect(() => {
    setOpen(false);
    setMenu(false);
  }, [path]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setMenu(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const aboutActive = aboutPaths.some((p) => path === p || path.startsWith(`${p}/`));

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 text-cream transition-all duration-700 ${
          scrolled ? "py-3" : "py-7"
        } ${scrolled || open ? "bg-ink/90 backdrop-blur-md" : ""}`}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 md:px-12">
          <Link to="/" aria-label="New Jerusalem, home" className="flex min-w-0 items-center gap-3">
            <img src={churchLogo} alt="The New Jerusalem Deliverance Ministry logo" width={593} height={564} className="h-12 w-12 shrink-0 object-contain md:h-14 md:w-14" />
            <span className="flex min-w-0 flex-col">
              <span className="font-display text-2xl italic sm:text-3xl">{identity["brandName"]}</span>
              <span className="eyebrow text-[9px] text-gold-soft sm:text-[10px]">{identity["tagline"]}</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-12 md:flex">
            <div className="relative" onPointerEnter={show} onPointerLeave={hide} onFocus={show} onBlur={hide}>
              <button
                type="button"
                aria-expanded={open}
                aria-haspopup="true"
                className={`link-draw eyebrow inline-flex items-center gap-2 pb-1 transition-colors ${
                  aboutActive ? "text-gold-soft" : "text-cream/80 hover:text-cream"
                }`}
              >
                {identity["aboutLabel"]}
                <span
                  className={`inline-block text-[13px] leading-none transition-transform duration-500 ${
                    open ? "rotate-45 text-gold-soft" : ""
                  }`}
                  aria-hidden
                >
                  +
                </span>
              </button>

              <div
                aria-hidden={!open}
                className={`absolute left-1/2 top-full -translate-x-1/2 pt-6 ${
                  open ? "pointer-events-auto visible" : "pointer-events-none invisible"
                }`}
                onPointerEnter={show}
                onPointerLeave={hide}
              >
                <div
                  className={`w-[430px] origin-top border border-cream/12 bg-ink/95 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-all duration-500 ${
                    open ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"
                  }`}
                >
                  {aboutItemsLive.map((i, idx) => (
                    <Link
                      key={i.to}
                      to={i.to}
                      className="group block border-b border-cream/8 px-6 py-4 transition-colors last:border-0 hover:bg-cream/5"
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="eyebrow text-[10px] text-gold-soft/60">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="font-display text-2xl italic text-cream/85 transition-colors group-hover:text-gold-soft">
                          {i.label}
                        </span>
                      </span>
                      <span className="mt-1 block pl-[46px] text-xs leading-relaxed text-cream/60">{i.desc}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {mainLinksLive.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="link-draw eyebrow pb-1 text-cream/80 transition-colors hover:text-cream"
                activeProps={{ className: "text-gold-soft" }}
              >
                {l.label}
              </Link>
            ))}

            <Link
              to="/giving"
              className="eyebrow rounded-full border border-gold/60 px-5 py-2.5 text-gold-soft transition-colors hover:bg-gold hover:text-ink"
            >
              {identity["giveLabel"]}
            </Link>
          </nav>

          <button
            onClick={() => setMenu(!menu)}
            className="cursor-pointer p-1 md:hidden"
            aria-label={menu ? "Close menu" : "Open menu"}
            aria-expanded={menu}
          >
            {menu ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
          </button>
        </div>
      </header>

      <div
        aria-hidden={!menu}
        className={`fixed inset-0 z-40 flex h-dvh max-h-dvh flex-col gap-8 overflow-y-auto overscroll-contain bg-ink px-8 pb-10 pt-28 text-cream transition-[clip-path,visibility] duration-1000 md:hidden ${
          menu
            ? "visible pointer-events-auto [clip-path:circle(150%_at_100%_0)]"
            : "invisible pointer-events-none [clip-path:circle(0%_at_100%_0)]"
        }`}
      >
        <div>
          <p className="eyebrow text-gold-soft">{identity["mobileChurchHeading"]}</p>
          <div className="mt-4 flex flex-col gap-3">
            {aboutItemsLive.map((l) => (
              <Link key={l.to} to={l.to} className="font-display text-3xl italic sm:text-4xl">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <p className="eyebrow text-gold-soft">{identity["mobileMoreHeading"]}</p>
          <div className="mt-4 flex flex-col gap-3">
            {mainLinksLive.map((l) => (
              <Link key={l.to} to={l.to} className="font-display text-3xl italic sm:text-4xl">
                {l.label}
              </Link>
            ))}
            <Link to="/giving" className="font-display text-3xl italic sm:text-4xl">
              {identity["givingLabel"]}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export function Footer() {
  const address = useChurchLocation();
  const { content } = useSiteContent();
  const contact = asRecord(content["footer-contact"]);
  const socialContent = asRecord(content["footer-socials"]);
  const identity = asRecord(content["site-identity"]);
  const footerLinksLive = footerLinks.map((item) => ({ ...item, label: identity[item.to === "/about" ? "aboutUsLabel" : item.to === "/ministry" ? "ministryLabel" : item.to === "/sermons" ? "sermonsLabel" : "eventsLabel"] ?? item.label }));
  const socials = [
    { label: "Facebook", href: socialContent["facebook"] },
    { label: "Instagram", href: socialContent["instagram"] },
    { label: "YouTube", href: socialContent["youtube"] },
    { label: "X", href: socialContent["x"] },
  ].filter((social) => social.href);
  return (
    <footer className="grain relative overflow-hidden bg-ink pt-20 text-cream">
      <div className="mx-auto max-w-[1400px] px-6 md:px-12">
        <div className="grid gap-12 py-12 md:grid-cols-3">
          <div>
            <p className="eyebrow text-gold-soft">{identity["footerVisit"]}</p>
            <p className="mt-4 font-display text-2xl italic">@ {contact["name"]}</p>
            <p className="mt-2 text-cream/75">{address}</p>
          </div>
          <div className="flex flex-col gap-2">
            <p className="eyebrow text-gold-soft">{identity["footerExplore"]}</p>
            <div className="mt-2 flex flex-col gap-2">
              {[...footerLinksLive, { to: "/admin", label: identity["adminLabel"] ?? "Admin" } as const].map((l) => (
                <Link key={l.to} to={l.to} className="link-draw w-fit text-cream/75 hover:text-cream">
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow text-gold-soft">{identity["footerContact"]}</p>
            <p className="mt-4 text-cream/75">{contact["email"]}<br />{contact["phone"]}</p>
            <p className="eyebrow mt-10 text-gold-soft">{identity["footerSocials"]}</p>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
              {socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="link-draw text-cream/75 hover:text-cream">
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-2 border-t border-cream/15 py-8 text-xs text-cream/40 md:flex-row">
          <span>© {new Date().getFullYear()} {contact["name"]}</span>
          <span className="italic">“{contact["verse"]}”</span>
        </div>
      </div>
    </footer>
  );
}

export function PageHero({ image, eyebrow, title, script }: { image: string; eyebrow: string; title: string; script: string }) {
  return (
    <section className="grain relative flex h-[85svh] min-h-[520px] items-end overflow-hidden bg-ink text-cream slant-bottom">
      <img src={image} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover" style={{ animation: "kenburns 8s ease-out forwards" }} />
      <div className="veil absolute inset-0" />
      <div className="relative mx-auto w-full max-w-[1400px] px-6 pb-[12vw] md:px-12">
        <p className="eyebrow rise text-gold-soft">{eyebrow}</p>
        <p className="script rise mt-4 text-5xl text-gold md:text-5xl" style={{ animationDelay: "150ms" }}>{script}</p>
        <h1 className="rise max-w-5xl font-display text-5xl leading-[0.9] md:text-7xl" style={{ animationDelay: "300ms" }}>
          {title}
        </h1>
      </div>
    </section>
  );
}

export function Marquee({ words }: { words: string[] }) {
  const row = [...words, ...words, ...words, ...words];
  return (
    <div className="overflow-hidden border-y border-border py-5">
      <div className="marquee flex w-max gap-10 whitespace-nowrap font-display text-2xl italic md:text-3xl">
        {row.map((w, i) => (
          <span key={i} className={i % 2 ? "text-gold" : ""}>
            {w} <span className="mx-6 text-gold">•</span>
          </span>
        ))}
      </div>
    </div>
  );
}
