import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useChurchLocation } from "@/content/location";

const links = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/sermons", label: "Sermons" },
  { to: "/events", label: "Events" },
  { to: "/giving", label: "Giving" },
  { to: "/ministry", label: "Ministry" },
  { to: "/connect", label: "Connect" },
] as const;

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [path]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-700 ${
          scrolled ? "bg-ink/85 py-3 backdrop-blur-md" : "py-7"
        } text-cream`}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 md:px-12">
          <Link to="/" className="flex items-baseline gap-2">
            <span className="font-display text-3xl italic">New Jerusalem</span>
            <span className="eyebrow hidden text-gold-soft sm:inline">City of Truth</span>
          </Link>
          <nav className="hidden items-center gap-10 md:flex">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="link-draw eyebrow pb-1 text-cream/80 transition-colors hover:text-cream"
                activeProps={{ className: "text-gold-soft" }}
                activeOptions={{ exact: true }}
              >
                {l.label}
              </Link>
            ))}
            <Link to="/visit" className="eyebrow rounded-full border border-gold/60 px-5 py-2.5 text-gold-soft transition-colors hover:bg-gold hover:text-ink">
              Plan a visit
            </Link>
          </nav>
          <button onClick={() => setOpen(!open)} className="eyebrow md:hidden" aria-label="Menu">
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </header>
      <div
        className={`fixed inset-0 z-40 flex flex-col justify-center gap-4 bg-ink px-8 text-cream transition-[clip-path] duration-1000 md:hidden ${
          open ? "[clip-path:circle(150%_at_100%_0)]" : "[clip-path:circle(0%_at_100%_0)]"
        }`}
      >
        {links.map((l) => (
          <Link key={l.to} to={l.to} className="font-display text-5xl italic">
            {l.label}
          </Link>
        ))}
      </div>
    </>
  );
}

const socials = [
  { label: "Facebook", href: "https://facebook.com" },
  { label: "Instagram", href: "https://instagram.com" },
  { label: "YouTube", href: "https://youtube.com" },
  { label: "X", href: "https://x.com" },
];

export function Footer() {
  const address = useChurchLocation();
  return (
    <footer className="grain relative overflow-hidden bg-ink pt-20 text-cream">
      <div className="mx-auto max-w-[1400px] px-6 md:px-12">
        <div className="grid gap-12 py-12 md:grid-cols-3">
          <div>
            <p className="eyebrow text-gold-soft">Visit</p>
            <p className="mt-4 font-display text-2xl italic">@ The New Jerusalem Deliverance Ministry</p>
            <p className="mt-2 text-cream/75">{address}</p>
          </div>
          <div className="flex flex-col gap-2">
            <p className="eyebrow text-gold-soft">Explore</p>
            <div className="mt-2 flex flex-col gap-2">
              {[...links, { to: "/visit", label: "Plan a visit" } as const, { to: "/dashboard", label: "Dashboard" } as const].map((l) => (
                <Link key={l.to} to={l.to} className="link-draw w-fit text-cream/75 hover:text-cream">
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow text-gold-soft">Contact</p>
            <p className="mt-4 text-cream/75">hello@newjerusalem.church<br />+234 800 000 0000</p>
            <p className="eyebrow mt-10 text-gold-soft">Socials</p>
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
          <span>© {new Date().getFullYear()} The New Jerusalem Deliverance Ministry</span>
          <span className="italic">“The Lord is my shepherd; I shall not want.”</span>
        </div>
      </div>
    </footer>
  );
}

export function PageHero({ image, eyebrow, title, script }: { image: string; eyebrow: string; title: string; script: string }) {
  return (
    <section className="grain relative flex h-[85vh] min-h-[560px] items-end overflow-hidden bg-ink text-cream slant-bottom">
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
            {w} <span className="mx-6 text-gold">—</span>
          </span>
        ))}
      </div>
    </div>
  );
}
