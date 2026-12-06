import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { hero1 as hero1 } from "@/content/photos";
import { hero2 as hero2 } from "@/content/photos";
import { hero3 as hero3 } from "@/content/photos";
import { pastor as pastor } from "@/content/photos";
import { choir as choir } from "@/content/photos";
import { candle as candle } from "@/content/photos";
import { youth as youth } from "@/content/photos";
import { baptism as baptism } from "@/content/photos";
import { worship as worship } from "@/content/photos";
import { study as study } from "@/content/photos";
import { fellowship as fellowship } from "@/content/photos";
import { LocationMap } from "@/components/site/LocationMap";
import { Reveal, Parallax } from "@/components/site/Reveal";
import { Marquee } from "@/components/site/Chrome";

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

const slides = [
  { src: hero1, line: "Lift your voice" },
  { src: hero2, line: "Rest in His light" },
  { src: hero3, line: "Belong to a family" },
];

function Hero() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 6500);
    return () => clearInterval(t);
  }, []);
  return (
    <section className="grain relative h-screen min-h-[640px] w-full overflow-hidden bg-ink text-cream">
      {slides.map((s, n) => (
        <div key={n} className={`hero-slide absolute inset-0 ${n === i ? "active" : ""}`}>
          <img src={s.src} alt="" width={1920} height={1088} className="h-full w-full object-cover" />
        </div>
      ))}
      <div className="veil absolute inset-0" />
      <div className="relative mx-auto flex h-full max-w-[1400px] flex-col justify-end px-6 pb-24 md:px-12">
        <p key={i} className="script rise text-5xl text-gold md:text-5xl">{slides[i]?.line}</p>
        <h1 className="rise mt-2 font-display text-[12vw] leading-[0.82] md:text-[7vw]" style={{ animationDelay: "200ms" }}>
          New <em className="font-light">Jerusalem</em>
        </h1>
        <div className="rise mt-10 flex flex-col justify-between gap-8 md:flex-row md:items-end" style={{ animationDelay: "500ms" }}>
          <p className="max-w-md text-lg text-cream/80">
            A church in Upogo, Okene, Kogi State where weary souls find rest, faith finds roots, and every story is welcome.
          </p>
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
            <Link to="/visit" className="eyebrow rounded-full bg-gold px-8 py-4 text-ink transition-transform hover:scale-105">
              Plan your visit
            </Link>
            <Link to="/sermons" className="eyebrow link-draw pb-1">Watch online</Link>
          </div>
        </div>
        <div className="absolute right-6 top-1/2 hidden -translate-y-1/2 flex-col gap-3 md:right-12 md:flex">
          {slides.map((_, n) => (
            <button key={n} onClick={() => setI(n)} aria-label={`Slide ${n + 1}`} className={`h-12 w-px transition-all duration-700 ${n === i ? "bg-gold" : "bg-cream/30"}`} />
          ))}
        </div>
      </div>
    </section>
  );
}

const sermons = [
  { title: "The Weight of Glory", speaker: "Pastor Daniel Okafor", series: "Unseen", img: hero2, date: "Oct 18" },
  { title: "Songs in the Night", speaker: "Rev. Ada Nwosu", series: "Psalms", img: choir, date: "Oct 11" },
  { title: "A Table for Everyone", speaker: "Pastor Daniel Okafor", series: "Belong", img: hero3, date: "Oct 04" },
];

function Home() {
  return (
    <>
      <Hero />

      {/* Welcome — offset collage */}
      <section className="relative mx-auto max-w-[1400px] px-6 py-32 md:px-12 md:py-48">
        <div className="grid items-center gap-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <Reveal><p className="eyebrow text-clay">Welcome home</p></Reveal>
            <h2 className="mt-6 font-display text-5xl leading-[0.95] md:text-5xl">
              <Reveal variant="line">We are a people</Reveal>
              <Reveal variant="line" delay={120}>being <em className="text-clay">made whole</em></Reveal>
              <Reveal variant="line" delay={240}>by grace.</Reveal>
            </h2>
            <Reveal delay={300}>
              <p className="mt-8 max-w-md text-lg leading-relaxed text-muted-foreground">
                Since November 3rd, 2016, the City of Truth has stood on one foundation — love. God Himself is our founder and overseer. Whether you're searching, returning or rooted, there is room here.
              </p>
              <Link to="/about" className="eyebrow link-draw mt-10 inline-block pb-1">Our story</Link>
            </Reveal>
          </div>
          <div className="relative h-[620px] md:col-span-7 md:h-[760px]">
            <Reveal variant="clip" className="absolute right-0 top-0 h-[78%] w-[58%] shadow-lift">
              <img src={pastor} alt="Pastor Daniel holding a bible" loading="lazy" className="h-full w-full object-cover" />
            </Reveal>
            <Reveal variant="clip" delay={250} className="absolute bottom-0 left-0 aspect-square w-[46%] shadow-lift">
              <img src={candle} alt="Candle held in worship" loading="lazy" className="h-full w-full object-cover" />
            </Reveal>
            <Parallax speed={0.2} className="absolute bottom-[18%] right-[4%]">
              <p className="script text-5xl text-gold md:text-6xl">since 2016</p>
            </Parallax>
          </div>
        </div>
      </section>

      <Marquee words={["Worship", "Word", "Wonder", "Welcome"]} />

      {/* Weekly gatherings — alternating full-bleed rows */}
      <section className="grain relative mt-24 bg-ink text-cream">
        <div className="mx-auto max-w-[1400px] px-6 pb-16 pt-28 md:px-12">
          <p className="eyebrow text-gold-soft">Every week</p>
          <h2 className="mt-4 font-display text-4xl md:text-5xl">Three ways to <em className="text-gold">gather</em></h2>
        </div>
        {[
          { day: "Sunday", time: "8:00 & 10:30 AM", name: "Worship & Teachings", note: "Heartfelt worship and a message from God's word for the whole family, with kids church in both services.", img: worship },
          { day: "Wednesday", time: "6:30 PM", name: "Bible Study & Prayers", note: "An evening around open Bibles — honest questions, careful teaching and time to pray for one another.", img: study },
          { day: "Friday", time: "6:00 PM", name: "Fellowship & Care", note: "Shared meals, laughter and real friendship. A night to be known, cared for and to care for others.", img: fellowship },
        ].map((s, n) => (
          <div key={s.name} className="grid min-h-[70vh] md:grid-cols-2">
            <div className={`flex items-center px-6 py-16 md:px-16 ${n % 2 ? "md:order-2" : ""}`}>
              <Reveal className="max-w-md">
                <p className="eyebrow text-gold-soft">{s.day} · {s.time}</p>
                <h3 className="mt-5 font-display text-4xl md:text-5xl">{s.name}</h3>
                <p className="mt-5 leading-relaxed text-cream/70">{s.note}</p>
              </Reveal>
            </div>
            <Reveal variant="clip" className={`relative min-h-[50vh] overflow-hidden ${n % 2 ? "md:order-1" : ""}`}>
              <img src={s.img} alt={s.name} loading="lazy" width={1280} height={960} className="absolute inset-0 h-full w-full object-cover" />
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
            <div key={s.title} className="sticky mb-16" style={{ top: `${110 + n * 36}px` }}>
              <Link to="/sermons" className="group grid overflow-hidden bg-ink text-cream shadow-lift md:grid-cols-5" style={{ transform: `rotate(${(n - 1) * 0.6}deg)` }}>
                <div className="relative h-72 overflow-hidden md:col-span-3 md:h-[440px]">
                  <img src={s.img} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.6s] group-hover:scale-110" />
                  <span className="absolute left-6 top-6 font-display text-6xl italic text-cream/90">0{n + 1}</span>
                </div>
                <div className="flex flex-col justify-between p-10 md:col-span-2">
                  <p className="eyebrow text-gold-soft">{s.series} · {s.date}</p>
                  <div>
                    <h3 className="font-display text-5xl leading-none">{s.title}</h3>
                    <p className="mt-4 text-cream/60">{s.speaker}</p>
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
            {[
              { img: choir, name: "Worship & Arts", cls: "col-span-2 row-span-2 md:col-span-2 md:row-span-3" },
              { img: youth, name: "Youth Collective", cls: "col-span-2 md:col-span-2" },
              { img: baptism, name: "New Life", cls: "row-span-2" },
              { img: candle, name: "Prayer", cls: "" },
              { img: hero3, name: "Community Groups", cls: "col-span-2 md:col-span-1 md:row-span-1" },
            ].map((m, n) => (
              <Reveal key={m.name} variant="clip" delay={n * 120} className={`group relative cursor-pointer overflow-hidden ${m.cls}`}>
                <img src={m.img} alt={m.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 text-cream">
                  <p className="font-display text-3xl italic md:text-4xl">{m.name}</p>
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
          <img src={hero2} alt="" loading="lazy" className="h-full w-full object-cover opacity-60" />
        </Parallax>
        <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">
          <Reveal>
            <p className="max-w-5xl font-display text-4xl italic leading-tight md:text-5xl">
              “Come to me, all you who are weary and burdened, and I will give you rest.”
            </p>
            <p className="eyebrow mt-10 text-gold-soft">Matthew 11:28</p>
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
              <img src={youth} alt="" loading="lazy" className="h-full w-full object-cover" />
            </Reveal>
          </div>
          <div className="md:col-span-8">
            {[
              ["Nov 02", "Harvest Thanksgiving", "A morning of gratitude, music and a shared feast."],
              ["Nov 14", "Youth Night: Ignite", "Live worship, honest talks and too much pizza."],
              ["Dec 06", "Women of Grace Retreat", "Two days of rest by the lagoon."],
              ["Dec 24", "Carols by Candlelight", "Our most beloved night of the year."],
            ].map(([d, t, s], n) => (
              <Reveal key={t} delay={n * 100}>
                <Link to="/events" className="group grid grid-cols-[110px_1fr] items-baseline gap-6 border-b border-border py-10 transition-all duration-700 hover:pl-4 md:grid-cols-[160px_1fr_auto]">
                  <span className="font-display text-3xl italic text-clay">{d}</span>
                  <div>
                    <h3 className="font-display text-4xl transition-colors group-hover:text-clay md:text-5xl">{t}</h3>
                    <p className="mt-2 text-muted-foreground">{s}</p>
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
