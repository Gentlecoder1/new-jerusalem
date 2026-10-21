import { createFileRoute } from "@tanstack/react-router";
import hero2 from "@/assets/hero-2.jpg";
import pastor from "@/assets/pastor.jpg";
import choir from "@/assets/choir.jpg";
import baptism from "@/assets/baptism.jpg";
import youth from "@/assets/youth.jpg";
import candle from "@/assets/candle.jpg";
import hero3 from "@/assets/hero-3.jpg";
import { Reveal, Parallax } from "@/components/site/Reveal";
import { PageHero, Marquee } from "@/components/site/Chrome";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Grace Haven Church" },
      { name: "description", content: "Our story, beliefs and the people who lead Grace Haven Church in Lagos." },
      { property: "og:title", content: "About Grace Haven Church" },
      { property: "og:description", content: "Three decades of faith, family and grace in the heart of Lagos." },
    ],
  }),
  component: About,
});

const beliefs = [
  ["Scripture", "The Bible is God's living word — trustworthy, true and our guide for all of life."],
  ["Grace", "We are saved not by effort but by the unearned love of Jesus Christ."],
  ["Community", "Faith grows best around tables, in homes, and in shared lives."],
  ["Mission", "We are sent into our city to serve, heal and love our neighbours."],
];

const timeline = [
  ["1991", "Twelve friends begin praying in a living room in Surulere."],
  ["2003", "Our first building opens its doors on Covenant Avenue."],
  ["2014", "Grace Haven Youth and the city outreach programme launch."],
  ["2026", "Over 3,000 people call Grace Haven home each week."],
];

function About() {
  return (
    <>
      <PageHero image={hero2} eyebrow="About us" script="our story" title="Rooted in grace" />

      <section className="mx-auto max-w-[1400px] px-6 py-32 md:px-12">
        <Reveal>
          <p className="max-w-5xl font-display text-4xl leading-snug md:text-6xl">
            We began as twelve friends and a borrowed living room. Today we are a family of thousands — still <em className="text-clay">gathering around the same simple hope.</em>
          </p>
        </Reveal>
      </section>

      {/* Timeline with scattered imagery */}
      <section className="grain relative bg-ink py-40 text-cream slant-top slant-bottom">
        <div className="mx-auto grid max-w-[1400px] gap-20 px-6 md:grid-cols-2 md:px-12">
          <div className="relative hidden h-[900px] md:block">
            <Reveal variant="clip" className="absolute left-0 top-0 h-[520px] w-[60%]">
              <img src={choir} alt="" loading="lazy" className="h-full w-full object-cover" />
            </Reveal>
            <Reveal variant="clip" delay={200} className="absolute bottom-0 right-0 aspect-[4/3] w-[70%]">
              <img src={youth} alt="" loading="lazy" className="h-full w-full object-cover" />
            </Reveal>
          </div>
          <div>
            <p className="eyebrow text-gold-soft">The journey</p>
            {timeline.map(([y, t], n) => (
              <Reveal key={y} delay={n * 120} className="border-b border-cream/15 py-10">
                <p className="font-display text-8xl italic text-gold-gradient">{y}</p>
                <p className="mt-2 max-w-sm text-lg text-cream/70">{t}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Beliefs — numbered folded cards */}
      <section className="mx-auto max-w-[1400px] px-6 py-32 md:px-12">
        <h2 className="font-display text-6xl md:text-8xl">
          <Reveal variant="line">What we</Reveal>
          <Reveal variant="line" delay={120}><em className="text-clay">believe</em></Reveal>
        </h2>
        <div className="mt-20 grid gap-px bg-border md:grid-cols-2">
          {beliefs.map(([t, d], n) => (
            <Reveal key={t} delay={n * 100} className="bg-background">
              <div className="group relative overflow-hidden p-12 md:p-16">
                <div className="absolute inset-0 origin-bottom scale-y-0 bg-ink transition-transform duration-700 ease-out group-hover:scale-y-100" />
                <div className="relative transition-colors duration-700 group-hover:text-cream">
                  <span className="font-display text-xl italic text-clay group-hover:text-gold">0{n + 1}</span>
                  <h3 className="mt-6 font-display text-5xl">{t}</h3>
                  <p className="mt-4 max-w-sm text-muted-foreground transition-colors duration-700 group-hover:text-cream/70">{d}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <Marquee words={["Faith", "Hope", "Love"]} />

      {/* Leadership */}
      <section className="mx-auto max-w-[1400px] px-6 pb-56 pt-32 md:px-12">
        <div className="grid items-center gap-16 md:grid-cols-12">
          <Reveal variant="clip" className="md:col-span-5 aspect-[3/4]">
            <img src={pastor} alt="Pastor Daniel Okafor" loading="lazy" className="h-full w-full object-cover" />
          </Reveal>
          <div className="md:col-span-6 md:col-start-7">
            <p className="eyebrow text-clay">Lead pastor</p>
            <h2 className="mt-4 font-display text-6xl md:text-7xl">Daniel Okafor</h2>
            <Reveal delay={150}>
              <p className="mt-8 text-lg leading-relaxed text-muted-foreground">
                Daniel has served Grace Haven for eighteen years. A teacher at heart, he loves long walks, slow coffee and helping people discover that the gospel is truly good news.
              </p>
              <p className="script mt-10 text-5xl text-clay">Daniel</p>
            </Reveal>
          </div>
        </div>
        <div className="mt-32 grid grid-cols-2 gap-6 md:grid-cols-4">
          {([
            [candle, "Rev. Ada Nwosu", "Associate Pastor", "aspect-square"],
            [baptism, "Tunde Bakare", "Worship Director", "aspect-[3/4] md:mt-16"],
            [hero3, "Grace Eze", "Community Life", "aspect-[4/5]"],
            [youth, "Samuel Ade", "Youth Pastor", "aspect-[2/3] md:mt-24"],
          ] as string[][]).map(([img, name, role, cls = ""], n) => (
            <Reveal key={name} delay={n * 120} className={cls.includes("mt") ? cls.split(" ").slice(1).join(" ") : ""}>
              <div className={`${cls.split(" ")[0]} overflow-hidden`}>
                <Parallax speed={0.06}>
                  <img src={img} alt={name} loading="lazy" className="h-full w-full scale-110 object-cover" />
                </Parallax>
              </div>
              <p className="mt-4 font-display text-2xl">{name}</p>
              <p className="eyebrow text-muted-foreground">{role}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
