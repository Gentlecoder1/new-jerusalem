import { createFileRoute } from "@tanstack/react-router";
import { hero3 as hero3 } from "@/content/photos";
import { hero1 as hero1 } from "@/content/photos";
import { candle as candle } from "@/content/photos";
import { youth as youth } from "@/content/photos";
import { choir as choir } from "@/content/photos";
import { baptism as baptism } from "@/content/photos";
import { Reveal } from "@/components/site/Reveal";
import { PageHero, Marquee } from "@/components/site/Chrome";

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title: "Events — The New Jerusalem Deliverance Ministry" },
      { name: "description", content: "Upcoming gatherings, retreats, youth nights and celebrations at The New Jerusalem Deliverance Ministry." },
      { property: "og:title", content: "Events — The New Jerusalem Deliverance Ministry" },
      { property: "og:description", content: "There's always a reason to gather. See what's coming up." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Events,
});

const events = [
  { day: "02", mon: "Nov", t: "Harvest Thanksgiving", where: "Main Sanctuary · 10:30 AM", d: "A morning of gratitude, choir and a shared feast for the whole family.", img: hero3 },
  { day: "14", mon: "Nov", t: "Youth Night: Ignite", where: "The Loft · 6:00 PM", d: "Live worship, honest conversations and far too much pizza.", img: youth },
  { day: "06", mon: "Dec", t: "Women of Grace Retreat", where: "Lekki Lagoon House", d: "Two days of rest, prayer and friendship by the water.", img: baptism },
  { day: "24", mon: "Dec", t: "Carols by Candlelight", where: "Main Sanctuary · 7:00 PM", d: "Our most beloved night — carols, candles and the Christmas story.", img: candle },
];

function Events() {
  return (
    <>
      <PageHero image={hero1} eyebrow="Events" script="gather with us" title="Seasons together" />

      {/* Featured event — overlapping frame */}
      <section className="mx-auto max-w-[1400px] px-6 py-32 md:px-12">
        <div className="relative grid md:grid-cols-12">
          <Reveal variant="clip" className="aspect-[4/3] md:col-span-8 md:aspect-[16/10]">
            <img src={choir} alt="" loading="lazy" className="h-full w-full object-cover" />
          </Reveal>
          <Reveal delay={300} className="relative z-10 -mt-24 bg-ink p-10 text-cream shadow-lift md:col-span-5 md:col-start-8 md:mt-32 md:-ml-24 md:self-end md:p-14">
            <p className="eyebrow text-gold-soft">Featured · Dec 24</p>
            <h2 className="mt-4 font-display text-5xl leading-none md:text-5xl">Carols by <em className="text-gold">Candlelight</em></h2>
            <p className="mt-6 text-cream/70">A thousand candles, a hundred voices and one ancient story. Bring a friend — doors open at 6:15 PM.</p>
            <button className="eyebrow mt-10 rounded-full bg-gold px-8 py-4 text-ink transition-transform hover:scale-105">Reserve seats</button>
          </Reveal>
        </div>
      </section>

      <Marquee words={["Celebrate", "Serve", "Gather"]} />

      {/* Ticket-style cards */}
      <section className="mx-auto max-w-[1400px] px-6 pb-56 pt-32 md:px-12">
        <h2 className="font-display text-5xl md:text-6xl">
          <Reveal variant="line">Coming</Reveal>
          <Reveal variant="line" delay={120}><em className="text-clay">up next</em></Reveal>
        </h2>
        <div className="mt-20 flex flex-col gap-10">
          {events.map((e, n) => (
            <Reveal key={e.t} delay={80}>
              <article className={`group grid overflow-hidden bg-card shadow-lift transition-transform duration-700 hover:-translate-y-2 md:grid-cols-[180px_1fr_340px] ${n % 2 ? "md:ml-24" : "md:mr-24"}`}>
                <div className="flex flex-row items-baseline gap-3 border-b border-dashed border-border bg-ink p-8 text-cream md:flex-col md:items-start md:border-b-0 md:border-r-2">
                  <span className="font-display text-6xl leading-none text-gold">{e.day}</span>
                  <span className="eyebrow">{e.mon} 2026</span>
                </div>
                <div className="p-8 md:p-12">
                  <p className="eyebrow text-clay">{e.where}</p>
                  <h3 className="mt-3 font-display text-4xl md:text-5xl">{e.t}</h3>
                  <p className="mt-4 max-w-md text-muted-foreground">{e.d}</p>
                  <span className="eyebrow link-draw mt-8 inline-block pb-1">Register</span>
                </div>
                <div className="relative h-64 overflow-hidden md:h-auto">
                  <img src={e.img} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-110" />
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
