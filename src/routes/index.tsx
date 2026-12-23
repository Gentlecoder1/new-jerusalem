import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LocationMap } from "@/components/site/LocationMap";
import { Reveal, Parallax } from "@/components/site/Reveal";
import { Marquee } from "@/components/site/Chrome";
import {
  asList,
  asRecord,
  sermonsFromContent,
  useSiteContent,
  type ContentRecord,
} from "@/content/site-content";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "The New Jerusalem Deliverance Ministry — A home for every heart" },
      { name: "description", content: "Worship, word and community in Upogo, Okene, Kogi State. Join us Sundays at 8:00 & 10:30 AM." },
      { property: "og:title", content: "The New Jerusalem Deliverance Ministry — A home for every heart" },
      { property: "og:description", content: "Worship, word and community in Upogo, Okene, Kogi State. Join us this Sunday." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Hero({ slides, text }: { slides: ContentRecord[]; text: ContentRecord }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 6500);
    return () => clearInterval(t);
  }, [slides.length]);
  const active = Math.min(i, Math.max(0, slides.length - 1));
  return (
    <section className="grain relative h-screen min-h-[640px] w-full overflow-hidden bg-ink text-cream">
      {slides.map((s, n) => (
        <div key={n} className={`hero-slide absolute inset-0 ${n === active ? "active" : ""}`}>
          <img src={s["image"]} alt="" width={1920} height={1088} className="h-full w-full object-cover" />
        </div>
      ))}
      <div className="veil absolute inset-0" />
      <div className="relative mx-auto flex h-full max-w-[1400px] flex-col justify-end px-6 pb-24 md:px-12">
        <p key={active} className="script rise text-5xl text-gold md:text-5xl">{slides[active]?.["caption"]}</p>
        <h1 className="rise mt-2 font-display text-[12vw] leading-[0.82] md:text-[7vw]" style={{ animationDelay: "200ms" }}>
          {text["headline"]}
        </h1>
        <div className="rise mt-10 flex flex-col justify-between gap-8 md:flex-row md:items-end" style={{ animationDelay: "500ms" }}>
          <p className="max-w-md text-lg text-cream/80">
            {text["sub"]}
          </p>
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
            <Link to="/visit" className="eyebrow rounded-full bg-gold px-8 py-4 text-ink transition-transform hover:scale-105">
              {text["cta"]}
            </Link>
            <Link to="/sermons" className="eyebrow link-draw pb-1">{text["secondaryCta"]}</Link>
          </div>
        </div>
        <div className="absolute right-6 top-1/2 hidden -translate-y-1/2 flex-col gap-3 md:right-12 md:flex">
          {slides.map((_, n) => (
            <button key={n} onClick={() => setI(n)} aria-label={`Slide ${n + 1}`} className={`h-12 w-px transition-all duration-700 ${n === active ? "bg-gold" : "bg-cream/30"}`} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Home() {
  const { content } = useSiteContent();
  const slides = asList(content["home-hero"]);
  const heroText = asRecord(content["home-hero-text"]);
  const welcome = asRecord(content["home-welcome"]);
  const gatherings = asList(content["home-gatherings"]);
  const sermons = sermonsFromContent(content["sermons-list"]).slice(0, 3);
  const ministries = asList(content["home-ministries"]);
  const scripture = asRecord(content["home-scripture"]);
  const events = asList(content["events-list"]).slice(0, 4);
  const marqueeWords = (asRecord(content["home-marquee"])["words"] ?? "")
    .split(",")
    .map((word) => word.trim())
    .filter(Boolean);
  const ministryClasses = [
    "col-span-2 row-span-2 md:col-span-2 md:row-span-3",
    "col-span-2 md:col-span-2",
    "row-span-2",
    "",
    "col-span-2 md:col-span-1 md:row-span-1",
  ];
  return (
    <>
      <Hero slides={slides} text={heroText} />

      {/* Welcome — offset collage */}
      <section className="relative mx-auto max-w-[1400px] px-6 py-32 md:px-12 md:py-48">
        <div className="grid items-center gap-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <Reveal><p className="eyebrow text-clay">{welcome["eyebrow"]}</p></Reveal>
            <h2 className="mt-6 font-display text-5xl leading-[0.95] md:text-5xl">{welcome["heading"]}</h2>
            <Reveal delay={300}>
              <p className="mt-8 max-w-md text-lg leading-relaxed text-muted-foreground">
                {welcome["body"]}
              </p>
              <Link to="/about" className="eyebrow link-draw mt-10 inline-block pb-1">{welcome["linkText"]}</Link>
            </Reveal>
          </div>
          <div className="relative h-[620px] md:col-span-7 md:h-[760px]">
            <Reveal variant="clip" className="absolute right-0 top-0 h-[78%] w-[58%] shadow-lift">
              <img src={welcome["image"]} alt="" loading="lazy" className="h-full w-full object-cover" />
            </Reveal>
            <Reveal variant="clip" delay={250} className="absolute bottom-0 left-0 aspect-square w-[46%] shadow-lift">
              <img src={welcome["secondaryImage"]} alt="" loading="lazy" className="h-full w-full object-cover" />
            </Reveal>
            <Parallax speed={0.2} className="absolute bottom-[18%] right-[4%]">
              <p className="script text-5xl text-gold md:text-6xl">{welcome["script"]}</p>
            </Parallax>
          </div>
        </div>
      </section>

      <Marquee words={marqueeWords} />

      {/* Weekly gatherings — alternating full-bleed rows */}
      <section className="grain relative mt-24 bg-ink text-cream">
        <div className="mx-auto max-w-[1400px] px-6 pb-16 pt-28 md:px-12">
          <p className="eyebrow text-gold-soft">Every week</p>
          <h2 className="mt-4 font-display text-4xl md:text-5xl">Three ways to <em className="text-gold">gather</em></h2>
        </div>
        {gatherings.map((s, n) => (
          <div key={`${s["day"]}-${s["name"]}-${n}`} className="grid min-h-[70vh] md:grid-cols-2">
            <div className={`flex items-center px-6 py-16 md:px-16 ${n % 2 ? "md:order-2" : ""}`}>
              <Reveal className="max-w-md">
                <p className="eyebrow text-gold-soft">{s["day"]} · {s["time"]}</p>
                <h3 className="mt-5 font-display text-4xl md:text-5xl">{s["name"]}</h3>
                <p className="mt-5 leading-relaxed text-cream/70">{s["text"]}</p>
              </Reveal>
            </div>
            <Reveal variant="clip" className={`relative min-h-[50vh] overflow-hidden ${n % 2 ? "md:order-1" : ""}`}>
              <img src={s["image"]} alt={s["name"]} loading="lazy" width={1280} height={960} className="absolute inset-0 h-full w-full object-cover" />
            </Reveal>
          </div>
        ))}
      </section>

      {/* Sermons — sticky stacking cards */}
      <section className="mx-auto max-w-[1400px] px-6 py-32 md:px-12">
        <div className="mb-20 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 className="font-display text-5xl leading-none md:text-6xl">
            <Reveal variant="line">Recent</Reveal>
            <Reveal variant="line" delay={120}><em className="text-clay">messages</em></Reveal>
          </h2>
          <Link to="/sermons" className="eyebrow link-draw pb-1">All sermons</Link>
        </div>
        <div className="relative">
          {sermons.map((s, n) => (
            <div key={s.slug} className="sticky mb-16" style={{ top: `${110 + n * 36}px` }}>
              <Link to="/sermons/$slug" params={{ slug: s.slug }} className="group grid overflow-hidden bg-ink text-cream shadow-lift md:grid-cols-5" style={{ transform: `rotate(${(n - 1) * 0.6}deg)` }}>
                <div className="relative h-72 overflow-hidden md:col-span-3 md:h-[440px]">
                  <img src={s.img} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.6s] group-hover:scale-110" />
                  <span className="absolute left-6 top-6 font-display text-6xl italic text-cream/90">0{n + 1}</span>
                </div>
                <div className="flex flex-col justify-between p-10 md:col-span-2">
                  <p className="eyebrow text-gold-soft">{s.s} · {s.d}</p>
                  <div>
                    <h3 className="font-display text-5xl leading-none">{s.t}</h3>
                    <p className="mt-4 text-cream/60">{s.sp}</p>
                  </div>
                  <span className="eyebrow link-draw w-fit pb-1 text-gold">Listen now</span>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Ministries — bento grid */}
      <section className="bg-secondary py-32">
        <div className="mx-auto max-w-[1400px] px-6 md:px-12">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 className="font-display text-5xl leading-none md:text-6xl">Life <em className="text-clay">together</em></h2>
            <p className="max-w-sm text-muted-foreground">Ministries for every season of life — find the people you'll grow with.</p>
          </Reveal>
          <div className="mt-20 grid auto-rows-[220px] grid-cols-2 gap-4 md:grid-cols-4 md:auto-rows-[240px]">
            {ministries.map((m, n) => (
              <Reveal key={`${m["name"]}-${n}`} variant="clip" delay={n * 120} className={`group relative cursor-pointer overflow-hidden ${ministryClasses[n % ministryClasses.length]}`}>
                <img src={m["image"]} alt={m["name"]} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 text-cream">
                  <p className="font-display text-3xl italic md:text-4xl">{m["name"]}</p>
                  <span className="eyebrow translate-y-3 opacity-0 transition-all duration-700 group-hover:translate-y-0 group-hover:opacity-100">Join</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Scripture interlude */}
      <section className="relative h-[90vh] overflow-hidden bg-ink text-cream">
        <Parallax speed={0.35} className="absolute inset-0 -top-[20%] h-[140%]">
          <img src={scripture["image"]} alt="" loading="lazy" className="h-full w-full object-cover opacity-60" />
        </Parallax>
        <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">
          <Reveal>
            <p className="max-w-5xl font-display text-4xl italic leading-tight md:text-5xl">
              “{scripture["quote"]}”
            </p>
            <p className="eyebrow mt-10 text-gold-soft">{scripture["reference"]}</p>
          </Reveal>
        </div>
      </section>

      {/* Events teaser — editorial list */}
      <section className="mx-auto max-w-[1400px] px-6 pb-32 pt-32 md:px-12">
        <div className="grid gap-16 md:grid-cols-12">
          <div className="md:col-span-4">
            <Reveal><p className="eyebrow text-clay">What's ahead</p></Reveal>
            <h2 className="mt-6 font-display text-5xl leading-none md:text-5xl">
              <Reveal variant="line">Gather</Reveal>
              <Reveal variant="line" delay={120}><em>with us</em></Reveal>
            </h2>
            <Reveal variant="clip" delay={200} className="mt-12 hidden aspect-[3/4] md:block">
              <img src={events[0]?.["image"]} alt="" loading="lazy" className="h-full w-full object-cover" />
            </Reveal>
          </div>
          <div className="md:col-span-8">
            {events.map((event, n) => (
              <Reveal key={`${event["title"]}-${n}`} delay={n * 100}>
                <Link to="/events" className="group grid grid-cols-[110px_1fr] items-baseline gap-6 border-b border-border py-10 transition-all duration-700 hover:pl-4 md:grid-cols-[160px_1fr_auto]">
                  <span className="font-display text-3xl italic text-clay">{event["date"]}</span>
                  <div>
                    <h3 className="font-display text-4xl transition-colors group-hover:text-clay md:text-5xl">{event["title"]}</h3>
                    <p className="mt-2 text-muted-foreground">{event["text"]}</p>
                  </div>
                  <span className="eyebrow hidden opacity-0 transition-opacity group-hover:opacity-100 md:block">Details</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <LocationMap />
    </>
  );
}
