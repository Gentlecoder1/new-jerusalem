import { createFileRoute } from "@tanstack/react-router";
import { hero2 as hero2 } from "@/content/photos";
import { pastor as pastor } from "@/content/photos";
import { choir as choir } from "@/content/photos";
import { baptism as baptism } from "@/content/photos";
import { youth as youth } from "@/content/photos";
import { candle as candle } from "@/content/photos";
import { hero3 as hero3 } from "@/content/photos";
import { LocationMap } from "@/components/site/LocationMap";
import { Reveal, Parallax } from "@/components/site/Reveal";
import { PageHero, Marquee } from "@/components/site/Chrome";
import { BeliefsScroller } from "@/components/site/BeliefsScroller";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — The New Jerusalem Deliverance Ministry" },
      { name: "description", content: "Our story, beliefs and the people who lead The New Jerusalem Deliverance Ministry in Upogo, Okene, Kogi State." },
      { property: "og:title", content: "About The New Jerusalem Deliverance Ministry" },
      { property: "og:description", content: "Faith, family and grace in Upogo, Okene, Kogi State." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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
  ["2014", "New Jerusalem Youth and the city outreach programme launch."],
  ["2026", "Over 3,000 people call New Jerusalem home each week."],
];

function About() {
  return (
    <>
      <PageHero image={hero2} eyebrow="About us" script="our story" title="Rooted in grace" />

      <section className="mx-auto max-w-[1400px] px-6 py-32 md:px-12">
        <Reveal>
          <p className="max-w-5xl font-display text-4xl leading-snug md:text-5xl">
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
                <p className="font-display text-6xl italic text-gold-gradient">{y}</p>
                <p className="mt-2 max-w-sm text-lg text-cream/70">{t}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Beliefs — pinned horizontal scroll */}
      <BeliefsScroller
        items={beliefs.map(([title, text], n) => ({ title: title ?? "", text: text ?? "", image: [candle, baptism, choir, youth][n] ?? candle }))}
      />

      <Marquee words={["Faith", "Hope", "Love"]} />

      {/* Testimonies */}
      <section className="bg-secondary py-28">
        <div className="mx-auto max-w-[1400px] px-6 md:px-12">
          <Reveal><p className="eyebrow text-clay">Testimonies</p></Reveal>
          <h2 className="mt-4 font-display text-4xl md:text-5xl">Stories of <em className="text-clay">grace</em></h2>
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {[
              ["I walked in grieving and unsure of God. Two years later I lead a prayer table every Wednesday.", "Chioma A.", "Member since 2022", baptism],
              ["My family found more than a church — we found aunties, uncles and friends for our children.", "Kunle & Bisi O.", "Members since 2018", hero3],
              ["Friday fellowship pulled me out of a lonely season. I finally feel known here.", "Emeka N.", "Member since 2024", youth],
            ].map(([q, name, since, img], n) => (
              <Reveal key={name} delay={n * 120} className={n === 1 ? "md:mt-12" : ""}>
                <figure className="flex h-full flex-col justify-between bg-card p-8 shadow-lift">
                  <blockquote className="font-display text-2xl italic leading-snug">“{q}”</blockquote>
                  <figcaption className="mt-8 flex items-center gap-4">
                    <img src={img} alt={name} loading="lazy" className="h-14 w-14 rounded-full object-cover" />
                    <span><span className="block font-display text-xl">{name}</span><span className="eyebrow text-muted-foreground">{since}</span></span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>


      {/* Leadership */}
      <section className="mx-auto max-w-[1400px] px-6 pb-32 pt-32 md:px-12">
        <div className="grid items-center gap-16 md:grid-cols-12">
          <Reveal variant="clip" className="md:col-span-5 aspect-[3/4]">
            <img src={pastor} alt="Pastor Daniel Okafor" loading="lazy" className="h-full w-full object-cover" />
          </Reveal>
          <div className="md:col-span-6 md:col-start-7">
            <p className="eyebrow text-clay">Lead pastor</p>
            <h2 className="mt-4 font-display text-5xl md:text-5xl">Daniel Okafor</h2>
            <Reveal delay={150}>
              <p className="mt-8 text-lg leading-relaxed text-muted-foreground">
                Daniel has served New Jerusalem for eighteen years. A teacher at heart, he loves long walks, slow coffee and helping people discover that the gospel is truly good news.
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
      <LocationMap />
    </>
  );
}
