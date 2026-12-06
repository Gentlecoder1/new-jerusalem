import { createFileRoute, Link } from "@tanstack/react-router";
import { hero1 as hero1 } from "@/content/photos";
import { hero2 as hero2 } from "@/content/photos";
import { choir as choir } from "@/content/photos";
import { baptism as baptism } from "@/content/photos";
import { candle as candle } from "@/content/photos";
import { youth as youth } from "@/content/photos";
import { worship as worship } from "@/content/photos";
import { study as study } from "@/content/photos";
import { fellowship as fellowship } from "@/content/photos";
import { pastor as pastor } from "@/content/photos";
import { PageHero, Marquee } from "@/components/site/Chrome";
import { Reveal } from "@/components/site/Reveal";
import { identity } from "@/content/ministry";

export const Route = createFileRoute("/ministry")({
  head: () => ({
    meta: [
      { title: "The Ministry — City of Truth | New Jerusalem Deliverance Ministry" },
      { name: "description", content: "Founded and overseen by God Himself on November 3rd, 2016. Mission, doctrine, leaders, mighty acts, books, music and more." },
      { property: "og:title", content: "The Ministry — City of Truth" },
      { property: "og:description", content: "Our foundation is love: mission, doctrine, leaders, mighty acts, books and music." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Ministry,
});

const words = [
  "“Behold, I make all things new.” — Revelation 21:5",
  "“Ye shall know the truth, and the truth shall make you free.” — John 8:32",
  "“Let all that you do be done in love.” — 1 Corinthians 16:14",
  "“The Lord is my light and my salvation.” — Psalm 27:1",
];

const activities = [
  ["The new earth creation", worship],
  ["Teaching of God", study],
  ["Saving all souls", fellowship],
  ["Healing & deliverance", candle],
] as const;

const leaders = [
  ["Trustee", "Name to be added", pastor],
  ["Leader", "Name to be added", youth],
  ["Minister", "Name to be added", choir],
  ["Instruments", "Our musicians & choir", worship],
] as const;

const media = [
  { t: "Photos & videos of Father's mighty acts", d: "Healings, deliverances and testimonies captured in our gatherings.", img: hero1, cls: "md:col-span-2 md:row-span-2" },
  { t: "Books by this ministry", d: "Teachings on love, truth and the new earth.", img: study, cls: "" },
  { t: "Music & movies", d: "Songs and films from the City of Truth.", img: choir, cls: "md:row-span-2" },
  { t: "Our mobile application", d: "Coming soon — sermons, the daily word and prayer on your phone.", img: youth, cls: "" },
];

const actions = [
  ["I want to be baptized", "Baptism"],
  ["Counselling & personal prayer", "Counselling"],
  ["Request a minister's visitation", "Request a minister's visitation"],
  ["Book an appointment", "Book an appointment"],
  ["Become one of the pillars", "Become one of the pillars"],
  ["Work with the ministry", "Work with the ministry"],
  ["Receive the Mark of Life", "Receive the Mark of Life"],
  ["Emergency need of our help", "Emergency — need help now"],
] as const;

function Ministry() {
  const today = words[new Date().getDate() % words.length];
  return (
    <>
      <PageHero image={hero2} eyebrow="The ministry" script="the city of truth" title="The New Jerusalem Deliverance Ministry" />

      <section className="mx-auto max-w-[1400px] px-6 py-28 md:px-12">
        <div className="grid gap-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <Reveal><p className="eyebrow text-clay">Who we are</p></Reveal>
            <h2 className="mt-4 font-display text-4xl md:text-5xl">Founded on <em className="text-gold">love</em>, overseen by God.</h2>
            <p className="mt-6 text-muted-foreground"><strong className="text-foreground">Mission:</strong> to teach the word of God, save all souls, heal and deliver, and prepare a people for the new earth.</p>
            <p className="mt-4 text-muted-foreground"><strong className="text-foreground">Doctrine:</strong> one God, the truth of His word, salvation through Christ, and love as the law that binds us.</p>
          </div>
          <dl className="grid grid-cols-2 gap-px bg-border md:col-span-7">
            {identity.map(([k, v], n) => (
              <Reveal key={k} delay={n * 60} className="bg-background p-6">
                <dt className="eyebrow text-muted-foreground">{k}</dt>
                <dd className="mt-2 font-display text-2xl">{v}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      <section className="grain bg-ink py-24 text-cream">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <p className="eyebrow text-gold-soft">Word of God for you today</p>
          <p className="mt-6 font-display text-3xl italic md:text-4xl">{today}</p>
          <Link to="/connect" search={{ reason: "Personal prayer request" }} className="eyebrow link-draw mt-10 inline-block pb-1 text-gold-soft">Get a word for you today</Link>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 py-28 md:px-12">
        <h2 className="font-display text-4xl md:text-5xl">What we <em className="text-clay">do</em></h2>
        <div className="mt-14 grid gap-4 md:grid-cols-4">
          {activities.map(([t, img], n) => (
            <Reveal key={t} variant="clip" delay={n * 100} className={`group relative overflow-hidden ${n % 2 ? "aspect-[3/4] md:mt-16" : "aspect-[4/5]"}`}>
              <img src={img} alt={t} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 to-transparent" />
              <p className="absolute bottom-6 left-6 right-6 font-display text-2xl italic text-cream">{t}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <Marquee words={["Love", "Truth", "Healing", "Deliverance", "Let love flow"]} />

      <section className="mx-auto max-w-[1400px] px-6 py-28 md:px-12">
        <p className="eyebrow text-clay">Trustees, leaders & ministers</p>
        <h2 className="mt-4 font-display text-4xl md:text-5xl">The people who <em>serve</em></h2>
        <div className="mt-14 grid grid-cols-2 gap-6 md:grid-cols-4">
          {leaders.map(([role, name, img], n) => (
            <Reveal key={role} delay={n * 100}>
              <div className="aspect-[4/5] overflow-hidden"><img src={img} alt={role} loading="lazy" className="h-full w-full object-cover" /></div>
              <p className="eyebrow mt-4 text-gold">{role}</p>
              <p className="font-display text-xl">{name}</p>
            </Reveal>
          ))}
        </div>
        <p className="mt-10 text-muted-foreground">Members: a growing family across Okene and beyond — every member is a living stone in the City of Truth.</p>
      </section>

      <section className="bg-secondary py-28">
        <div className="mx-auto max-w-[1400px] px-6 md:px-12">
          <h2 className="font-display text-4xl md:text-5xl">Media & <em className="text-clay">resources</em></h2>
          <div className="mt-14 grid auto-rows-[240px] gap-4 md:grid-cols-4">
            {media.map((m, n) => (
              <Reveal key={m.t} variant="clip" delay={n * 100} className={`group relative overflow-hidden ${m.cls}`}>
                <img src={m.img} alt={m.t} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-cream">
                  <p className="font-display text-2xl italic">{m.t}</p>
                  <p className="mt-1 text-sm text-cream/75">{m.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 py-28 md:px-12">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="eyebrow text-clay">Get involved</p>
            <h2 className="mt-4 font-display text-4xl md:text-5xl">The fountain of the water of life is here.</h2>
            <p className="mt-6 text-muted-foreground">Help the feeble, as we were taught. Choose how you'd like to reach us.</p>
            <img src={baptism} alt="" loading="lazy" className="mt-10 hidden aspect-[3/4] w-full object-cover md:block" />
          </div>
          <div className="md:col-span-8">
            {actions.map(([label, reason], n) => (
              <Reveal key={label} delay={n * 60}>
                <Link to="/connect" search={{ reason }} className="group flex items-baseline justify-between gap-6 border-b border-border py-7 transition-all duration-700 hover:pl-4">
                  <span className="font-display text-3xl transition-colors group-hover:text-clay md:text-4xl">{label}</span>
                  <span className={`eyebrow ${reason.startsWith("Emergency") ? "text-gold" : "text-muted-foreground"}`}>Connect</span>
                </Link>
              </Reveal>
            ))}
            <div className="mt-10 flex flex-wrap gap-6">
              <Link to="/giving" className="eyebrow rounded-full bg-ink px-8 py-4 text-cream">Make a donation</Link>
              <Link to="/visit" className="eyebrow rounded-full border border-ink px-8 py-4">I want to visit the church</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
