import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import hero1 from "@/assets/hero-1.jpg";
import hero2 from "@/assets/hero-2.jpg";
import hero3 from "@/assets/hero-3.jpg";
import choir from "@/assets/choir.jpg";
import candle from "@/assets/candle.jpg";
import baptism from "@/assets/baptism.jpg";
import youth from "@/assets/youth.jpg";
import { Reveal } from "@/components/site/Reveal";
import { PageHero } from "@/components/site/Chrome";

export const Route = createFileRoute("/sermons")({
  head: () => ({
    meta: [
      { title: "Sermons — Grace Haven Church" },
      { name: "description", content: "Watch and listen to recent messages and sermon series from Grace Haven Church." },
      { property: "og:title", content: "Sermons — Grace Haven Church" },
      { property: "og:description", content: "Messages of hope, truth and grace — watch or listen anytime." },
    ],
  }),
  component: Sermons,
});

const series = ["All", "Unseen", "Psalms", "Belong", "Advent"];
const list = [
  { t: "The Weight of Glory", s: "Unseen", sp: "Pastor Daniel Okafor", d: "Oct 18, 2026", len: "42 min", img: hero2, ratio: "aspect-[4/5]" },
  { t: "Songs in the Night", s: "Psalms", sp: "Rev. Ada Nwosu", d: "Oct 11, 2026", len: "38 min", img: choir, ratio: "aspect-[3/4]" },
  { t: "A Table for Everyone", s: "Belong", sp: "Pastor Daniel Okafor", d: "Oct 04, 2026", len: "45 min", img: hero3, ratio: "aspect-[16/10]" },
  { t: "Light in Dark Places", s: "Advent", sp: "Samuel Ade", d: "Sep 27, 2026", len: "33 min", img: candle, ratio: "aspect-square" },
  { t: "Deep Waters", s: "Unseen", sp: "Pastor Daniel Okafor", d: "Sep 20, 2026", len: "40 min", img: baptism, ratio: "aspect-[2/3]" },
  { t: "Young & Unafraid", s: "Belong", sp: "Samuel Ade", d: "Sep 13, 2026", len: "29 min", img: youth, ratio: "aspect-[4/3]" },
];

function Sermons() {
  const [f, setF] = useState("All");
  const shown = list.filter((x) => f === "All" || x.s === f);
  return (
    <>
      <PageHero image={hero1} eyebrow="Sermons" script="hear the word" title="Messages of hope" />

      {/* Featured */}
      <section className="mx-auto max-w-[1400px] px-6 py-32 md:px-12">
        <div className="grid items-center gap-12 md:grid-cols-12">
          <Reveal variant="clip" className="relative aspect-video md:col-span-8">
            <img src={hero2} alt="" loading="lazy" className="h-full w-full object-cover" />
            <div className="absolute inset-0 flex items-center justify-center">
              <button className="arch-full flex h-28 w-28 items-center justify-center bg-cream/90 font-display text-2xl italic text-ink backdrop-blur transition-transform duration-500 hover:scale-110">
                Play
              </button>
            </div>
          </Reveal>
          <div className="md:col-span-4">
            <p className="eyebrow text-clay">Latest · Series “Unseen”</p>
            <h2 className="mt-4 font-display text-6xl leading-none">The Weight of Glory</h2>
            <p className="mt-6 text-muted-foreground">2 Corinthians 4:16–18. What if the things we cannot see are more real than the things we can?</p>
            <p className="script mt-8 text-4xl text-clay">Pastor Daniel</p>
          </div>
        </div>
      </section>

      {/* Filter + masonry */}
      <section className="grain bg-ink pb-56 pt-40 text-cream slant-top">
        <div className="mx-auto max-w-[1400px] px-6 md:px-12">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <h2 className="font-display text-6xl md:text-8xl"><em>The archive</em></h2>
            <div className="flex flex-wrap gap-2">
              {series.map((s) => (
                <button
                  key={s}
                  onClick={() => setF(s)}
                  className={`eyebrow rounded-full border px-5 py-2.5 transition-all duration-500 ${f === s ? "border-gold bg-gold text-ink" : "border-cream/25 text-cream/70 hover:border-gold"}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-20 columns-1 gap-8 md:columns-2 lg:columns-3">
            {shown.map((x, n) => (
              <Reveal key={x.t} delay={(n % 3) * 120} className="mb-12 break-inside-avoid">
                <article className="group cursor-pointer">
                  <div className={`relative ${x.ratio} overflow-hidden`}>
                    <img src={x.img} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
                    <span className="absolute bottom-6 left-6 translate-y-4 font-display text-2xl italic opacity-0 transition-all duration-700 group-hover:translate-y-0 group-hover:opacity-100">
                      Watch · {x.len}
                    </span>
                    <span className="eyebrow absolute right-0 top-0 bg-gold px-4 py-2 text-ink">{x.s}</span>
                  </div>
                  <p className="eyebrow mt-6 text-gold-soft">{x.d}</p>
                  <h3 className="mt-2 font-display text-4xl leading-tight transition-colors group-hover:text-gold">{x.t}</h3>
                  <p className="mt-1 text-cream/55">{x.sp}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
